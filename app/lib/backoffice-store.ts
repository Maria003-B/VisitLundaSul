import "server-only";

import { randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { normalizeInvestDeskStatus, type InvestDeskStatus } from "@/app/lib/invest-desk";
import type { Submission } from "@/app/lib/submissions";
import {
  backofficeContentPayloadSchema,
  backofficeContentKinds,
  backofficeContentStatuses,
  type BackofficeContentEntry,
  type BackofficeContentKind,
  type BackofficeContentPayload,
  type BackofficeContentStatus,
  type BackofficeOverview,
  type GalleryAdminSubmission,
  type InvestDeskAdminRequest,
} from "@/app/lib/backoffice-models";

declare global {
  var backofficePool: Pool | undefined;
}

export class BackofficeStorageNotConfiguredError extends Error {}
export class BackofficeRecordNotFoundError extends Error {}
export class GalleryReviewConflictError extends Error {}
export class GalleryFeaturedLimitError extends Error {}

export const isBackofficeStorageConfigured = () =>
  Boolean(process.env.DATABASE_URL?.trim());

const galleryUploadMaxRequests = 5;

function getPool() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new BackofficeStorageNotConfiguredError(
      "DATABASE_URL is required for Backoffice storage.",
    );
  }

  if (!globalThis.backofficePool) {
    globalThis.backofficePool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalThis.backofficePool;
}

export async function registerGalleryUploadAttempt(adminEmail: string) {
  const result = await getPool().query<{
    window_started_at: Date | string;
    request_count: number;
    retry_after_seconds: number | string;
  }>(
    `INSERT INTO gallery_upload_rate_limits
       (admin_email, window_started_at, request_count)
     VALUES ($1, CURRENT_TIMESTAMP, 1)
     ON CONFLICT (admin_email) DO UPDATE SET
       window_started_at = CASE
         WHEN gallery_upload_rate_limits.window_started_at <= CURRENT_TIMESTAMP - INTERVAL '1 minute'
         THEN CURRENT_TIMESTAMP
         ELSE gallery_upload_rate_limits.window_started_at
       END,
       request_count = CASE
         WHEN gallery_upload_rate_limits.window_started_at <= CURRENT_TIMESTAMP - INTERVAL '1 minute'
         THEN 1
         ELSE gallery_upload_rate_limits.request_count + 1
       END
     RETURNING window_started_at, request_count,
       GREATEST(
         1,
         CEIL(EXTRACT(EPOCH FROM (
           window_started_at + INTERVAL '1 minute' - CURRENT_TIMESTAMP
         )))
       ) AS retry_after_seconds`,
    [adminEmail.trim().toLowerCase()],
  );
  const bucket = result.rows[0];
  if (!bucket) throw new Error("Gallery upload rate limit query returned no result.");
  if (Number(bucket.request_count) <= galleryUploadMaxRequests) return null;

  return Number(bucket.retry_after_seconds);
}

function toIso(value: Date | string) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function parseContentPayload(value: unknown): BackofficeContentPayload {
  const result = backofficeContentPayloadSchema.safeParse(value);
  if (!result.success) {
    throw new Error("Stored Backoffice content has an invalid shape.");
  }
  return result.data;
}

function mapInvestRequest(row: {
  reference: string;
  submitted_at: Date | string;
  status: string;
  nature: string;
  sector: string;
  full_name: string;
  institution: string;
  email: string;
  phone: string;
  municipality: string;
  country: string;
  amount: string;
  description: string;
}): InvestDeskAdminRequest {
  return {
    reference: row.reference,
    submittedAt: toIso(row.submitted_at),
    status: normalizeInvestDeskStatus(row.status),
    nature: row.nature,
    sector: row.sector,
    fullName: row.full_name,
    institution: row.institution,
    email: row.email,
    phone: row.phone,
    municipality: row.municipality,
    country: row.country,
    amount: row.amount,
    description: row.description,
  };
}

async function writeAudit(
  client: PoolClient,
  actor: string,
  action: string,
  entityType: string,
  entityId: string,
  changes: Record<string, unknown>,
) {
  await client.query(
    `INSERT INTO backoffice_audit_log
       (id, actor, action, entity_type, entity_id, changes)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [randomUUID(), actor, action, entityType, entityId, JSON.stringify(changes)],
  );
}

export async function getBackofficeOverview(): Promise<BackofficeOverview> {
  const result = await getPool().query<{
    new_invest_requests: string;
    total_invest_requests: string;
    gallery_under_review: string;
  }>(
    `SELECT
       (SELECT COUNT(*) FROM invest_requests WHERE status = 'Recebido') AS new_invest_requests,
       (SELECT COUNT(*) FROM invest_requests) AS total_invest_requests,
       (SELECT COUNT(*) FROM gallery_submissions WHERE status = 'Em revisão') AS gallery_under_review`,
  );
  const counts = result.rows[0];
  if (!counts) throw new Error("Backoffice overview query returned no result.");

  const recentRequests = await listInvestDeskRequests({ limit: 5 });
  return {
    newInvestRequests: Number(counts.new_invest_requests),
    totalInvestRequests: Number(counts.total_invest_requests),
    galleryUnderReview: Number(counts.gallery_under_review),
    recentRequests,
  };
}

export async function listInvestDeskRequests(options: {
  query?: string;
  status?: InvestDeskStatus | "";
  limit?: number;
} = {}): Promise<InvestDeskAdminRequest[]> {
  const conditions: string[] = [];
  const values: (string | string[] | number)[] = [];

  if (options.query?.trim()) {
    values.push(`%${options.query.trim()}%`);
    conditions.push(
      `(reference ILIKE $${values.length} OR full_name ILIKE $${values.length} OR municipality ILIKE $${values.length})`,
    );
  }
  if (options.status) {
    const compatibleStatuses =
      options.status === "Encaminhado (AIPEX / Tutela)"
        ? [options.status, "Encaminhado"]
        : options.status === "Encerrado"
          ? [options.status, "Concluído"]
          : [options.status];
    values.push(compatibleStatuses);
    conditions.push(`status = ANY($${values.length}::text[])`);
  }

  const limit = Math.min(Math.max(options.limit ?? 100, 1), 100);
  values.push(limit);
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await getPool().query(
    `SELECT reference, created_at AS submitted_at, status, nature, sector,
            full_name, institution, email, phone, municipality, country, amount,
            description
     FROM invest_requests
     ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${values.length}`,
    values,
  );
  return result.rows.map(mapInvestRequest);
}

export async function findInvestDeskAdminRequest(
  reference: string,
): Promise<InvestDeskAdminRequest | null> {
  const result = await getPool().query(
    `SELECT reference, created_at AS submitted_at, status, nature, sector,
            full_name, institution, email, phone, municipality, country, amount,
            description
     FROM invest_requests
     WHERE reference = $1`,
    [reference],
  );
  const row = result.rows[0];
  return row ? mapInvestRequest(row) : null;
}

export async function getInvestDeskStatusHistory(reference: string) {
  const result = await getPool().query<{
    previous_status: string;
    next_status: string;
    changed_by: string;
    changed_at: Date | string;
  }>(
    `SELECT previous_status, next_status, changed_by, changed_at
     FROM invest_request_status_history
     WHERE reference = $1
     ORDER BY changed_at DESC`,
    [reference],
  );
  return result.rows.map((row) => ({
    previousStatus: row.previous_status,
    nextStatus: row.next_status,
    changedBy: row.changed_by,
    changedAt: toIso(row.changed_at),
  }));
}

export async function updateInvestDeskStatus(
  reference: string,
  nextStatus: InvestDeskStatus,
  actor: string,
) {
  const client = await getPool().connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;
    const selected = await client.query<{ status: string }>(
      "SELECT status FROM invest_requests WHERE reference = $1 FOR UPDATE",
      [reference],
    );
    const previousStatus = selected.rows[0]?.status;
    if (!previousStatus) throw new BackofficeRecordNotFoundError();

    if (previousStatus !== nextStatus) {
      await client.query(
        "UPDATE invest_requests SET status = $2 WHERE reference = $1",
        [reference, nextStatus],
      );
      await client.query(
        `INSERT INTO invest_request_status_history
           (id, reference, previous_status, next_status, changed_by)
         VALUES ($1, $2, $3, $4, $5)`,
        [randomUUID(), reference, previousStatus, nextStatus, actor],
      );
      await writeAudit(client, actor, "status_updated", "invest_request", reference, {
        previousStatus,
        nextStatus,
      });
    }

    await client.query("COMMIT");
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Backoffice transaction rollback failed", rollbackError);
      }
    }
    throw error;
  } finally {
    client.release();
  }
}

function mapGallerySubmission(row: {
  id: string;
  title: string;
  category: string;
  format: "photo" | "video";
  municipality: string;
  file_name: string;
  file_type: string;
  has_file: boolean;
  external_url: string;
  cover_base: string;
  cover_image: string;
  caption: string;
  credit: string;
  status: GalleryAdminSubmission["status"];
  rejection_reason: string;
  featured: boolean;
  submitted_at: Date | string;
}): GalleryAdminSubmission {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    format: row.format,
    municipality: row.municipality,
    fileName: row.file_name,
    fileType: row.file_type,
    hasFile: row.has_file,
    externalUrl: row.external_url,
    coverBase: row.cover_base,
    coverImage: row.cover_image,
    caption: row.caption,
    credit: row.credit,
    status: row.status,
    rejectionReason: row.rejection_reason,
    featured: row.featured,
    submittedAt: toIso(row.submitted_at),
  };
}

const galleryColumns = `id, title, category, format, municipality, file_name,
  file_type, (file_data_url <> '') AS has_file, external_url, cover_base, cover_image, caption,
  credit, status, rejection_reason, featured, submitted_at`;

export async function listGallerySubmissions(
  status?: GalleryAdminSubmission["status"],
): Promise<GalleryAdminSubmission[]> {
  const result = status
    ? await getPool().query(
        `SELECT ${galleryColumns} FROM gallery_submissions
         WHERE status = $1 ORDER BY submitted_at DESC LIMIT 100`,
        [status],
      )
    : await getPool().query(
        `SELECT ${galleryColumns} FROM gallery_submissions
         ORDER BY submitted_at DESC LIMIT 100`,
      );
  return result.rows.map(mapGallerySubmission);
}

export async function createGallerySubmission(
  submission: Extract<Submission, { type: "gallery" }>,
  actor: string,
  approveImmediately = false,
) {
  const client = await getPool().connect();
  let transactionStarted = false;
  const id = randomUUID();
  try {
    await client.query("BEGIN");
    transactionStarted = true;
    await client.query(
      `INSERT INTO gallery_submissions
         (id, title, category, format, municipality, file_name, file_type,
          file_data_url, external_url, cover_base, cover_image, caption, credit,
          publication_consent, status, reviewed_by, reviewed_at, approved_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, TRUE,
          $14, $15, CASE WHEN $14 = 'Publicado' THEN $16::timestamptz ELSE NULL END,
          CASE WHEN $14 = 'Publicado' THEN $16::timestamptz ELSE NULL END)`,
      [
        id,
        submission.title,
        submission.category,
        submission.format,
        submission.municipality,
        submission.file?.name ?? "",
        submission.file?.type ?? "",
        submission.file?.dataUrl ?? "",
        submission.externalUrl,
        submission.coverBase,
        submission.coverImage,
        submission.caption,
        submission.credit,
        approveImmediately ? "Publicado" : "Em revisão",
        actor,
        new Date().toISOString(),
      ],
    );
    await writeAudit(
      client,
      actor,
      approveImmediately ? "submission_approved" : "submission_received",
      "gallery_submission",
      id,
      { status: approveImmediately ? "Publicado" : "Em revisão" },
    );
    await client.query("COMMIT");
    transactionStarted = false;
    return id;
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Backoffice transaction rollback failed", rollbackError);
      }
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function reviewGallerySubmission(
  id: string,
  action: "approve" | "reject" | "feature",
  actor: string,
  reason = "",
) {
  const client = await getPool().connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;
    const selected = await client.query<{
      status: GalleryAdminSubmission["status"];
      featured: boolean;
    }>(
      "SELECT status, featured FROM gallery_submissions WHERE id = $1 FOR UPDATE",
      [id],
    );
    const previous = selected.rows[0];
    if (!previous) throw new BackofficeRecordNotFoundError();

    let nextStatus = previous.status;
    let nextFeatured = previous.featured;
    if (action === "approve" || action === "reject") {
      if (previous.status !== "Em revisão") throw new GalleryReviewConflictError();
      nextStatus = action === "approve" ? "Publicado" : "Rejeitada";
      await client.query(
        `UPDATE gallery_submissions
         SET status = $2, rejection_reason = $3, reviewed_by = $4,
             reviewed_at = CURRENT_TIMESTAMP,
             approved_at = CASE WHEN $2 = 'Publicado' THEN CURRENT_TIMESTAMP ELSE NULL END
         WHERE id = $1`,
        [id, nextStatus, action === "reject" ? reason : "", actor],
      );
    } else {
      if (previous.status !== "Publicado") throw new GalleryReviewConflictError();
      nextFeatured = !previous.featured;
      if (nextFeatured) {
        await client.query("LOCK TABLE gallery_submissions IN SHARE ROW EXCLUSIVE MODE");
        const count = await client.query<{ count: string }>(
          "SELECT COUNT(*) AS count FROM gallery_submissions WHERE status = 'Publicado' AND featured = TRUE",
        );
        if (Number(count.rows[0]?.count ?? 0) >= 5) {
          throw new GalleryFeaturedLimitError();
        }
      }
      await client.query(
        "UPDATE gallery_submissions SET featured = $2, reviewed_by = $3 WHERE id = $1",
        [id, nextFeatured, actor],
      );
    }

    await writeAudit(client, actor, `gallery_${action}`, "gallery_submission", id, {
      previousStatus: previous.status,
      nextStatus,
      previousFeatured: previous.featured,
      nextFeatured,
      reason: action === "reject" ? reason : "",
    });
    await client.query("COMMIT");
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Backoffice transaction rollback failed", rollbackError);
      }
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function getPublishedGallerySubmissions() {
  const result = await getPool().query<{
    id: string;
    title: string;
    category: string;
    format: "photo" | "video";
    municipality: string;
    has_file: boolean;
    external_url: string;
    cover_image: string;
    caption: string;
    credit: string;
    featured: boolean;
    approved_at: Date | string | null;
  }>(
    `SELECT id, title, category, format, municipality,
            (file_data_url <> '') AS has_file,
            external_url, cover_image, caption, credit, featured, approved_at
     FROM gallery_submissions
     WHERE status = 'Publicado'
     ORDER BY featured DESC, approved_at DESC NULLS LAST, submitted_at DESC`,
  );
  return result.rows;
}

export async function getGallerySubmissionMedia(
  id: string,
  publishedOnly = false,
) {
  const result = await getPool().query<{
    file_type: string;
    file_data_url: string;
  }>(
    `SELECT file_type, file_data_url
     FROM gallery_submissions
     WHERE id = $1 AND file_data_url <> ''
       ${publishedOnly ? "AND status = 'Publicado'" : ""}
     LIMIT 1`,
    [id],
  );
  const item = result.rows[0];
  if (!item) return null;

  const match = /^data:(image\/(?:jpeg|png|webp)|video\/(?:mp4|webm));base64,([A-Za-z0-9+/]*={0,2})$/.exec(
    item.file_data_url,
  );
  if (!match || match[1] !== item.file_type) {
    throw new Error("Stored gallery media is invalid.");
  }
  return {
    contentType: item.file_type,
    body: Buffer.from(match[2], "base64"),
  };
}

function mapContentEntry(row: {
  id: string;
  kind: BackofficeContentKind;
  status: BackofficeContentStatus;
  payload: unknown;
  created_at: Date | string;
  updated_at: Date | string;
}): BackofficeContentEntry {
  return {
    id: row.id,
    kind: row.kind,
    status: row.status,
    payload: parseContentPayload(row.payload),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export async function listBackofficeContent(options: {
  kind?: BackofficeContentKind;
  status?: BackofficeContentStatus;
} = {}): Promise<BackofficeContentEntry[]> {
  const conditions: string[] = [];
  const values: unknown[] = [];
  if (options.kind) {
    values.push(options.kind);
    conditions.push(`kind = $${values.length}`);
  }
  if (options.status) {
    values.push(options.status);
    conditions.push(`status = $${values.length}`);
  }
  values.push(100);
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await getPool().query(
    `SELECT id, kind, status, payload, created_at, updated_at
     FROM backoffice_content ${whereClause}
     ORDER BY updated_at DESC LIMIT $${values.length}`,
    values,
  );
  return result.rows.map(mapContentEntry);
}

export async function findBackofficeContent(id: string) {
  const result = await getPool().query(
    `SELECT id, kind, status, payload, created_at, updated_at
     FROM backoffice_content WHERE id = $1`,
    [id],
  );
  const row = result.rows[0];
  return row ? mapContentEntry(row) : null;
}

export async function getPublishedBackofficeContent(
  kind: BackofficeContentKind,
) {
  return listBackofficeContent({ kind, status: "Publicado" });
}

export async function saveBackofficeContent(input: {
  id?: string;
  kind: BackofficeContentKind;
  status: BackofficeContentStatus;
  payload: BackofficeContentPayload;
  actor: string;
}) {
  if (
    !backofficeContentKinds.some((kind) => kind === input.kind) ||
    !backofficeContentStatuses.some((status) => status === input.status)
  ) {
    throw new Error("Invalid Backoffice content state.");
  }

  const payload = backofficeContentPayloadSchema.parse(input.payload);
  const client = await getPool().connect();
  let transactionStarted = false;
  const id = input.id ?? randomUUID();
  try {
    await client.query("BEGIN");
    transactionStarted = true;
    const existing = input.id
      ? await client.query<{ kind: BackofficeContentKind; status: BackofficeContentStatus; payload: unknown }>(
          "SELECT kind, status, payload FROM backoffice_content WHERE id = $1 FOR UPDATE",
          [id],
        )
      : null;

    if (input.id && !existing?.rows[0]) throw new BackofficeRecordNotFoundError();

    if (existing?.rows[0]) {
      const previous = existing.rows[0];
      const previousPayload = parseContentPayload(previous.payload);
      const changedFields = (
        Object.keys(payload) as (keyof BackofficeContentPayload)[]
      ).filter((key) => payload[key] !== previousPayload[key]);
      await client.query(
        `UPDATE backoffice_content
         SET kind = $2, status = $3, payload = $4::jsonb,
             updated_by = $5, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [id, input.kind, input.status, JSON.stringify(payload), input.actor],
      );
      await writeAudit(client, input.actor, "content_updated", "content", id, {
        previousKind: previous.kind,
        nextKind: input.kind,
        previousStatus: previous.status,
        nextStatus: input.status,
        changedFields,
      });
    } else {
      await client.query(
        `INSERT INTO backoffice_content
           (id, kind, status, payload, created_by, updated_by)
         VALUES ($1, $2, $3, $4::jsonb, $5, $5)`,
        [id, input.kind, input.status, JSON.stringify(payload), input.actor],
      );
      await writeAudit(client, input.actor, "content_created", "content", id, {
        kind: input.kind,
        status: input.status,
        changedFields: Object.keys(payload),
      });
    }

    await client.query("COMMIT");
    transactionStarted = false;
    return id;
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Backoffice transaction rollback failed", rollbackError);
      }
    }
    throw error;
  } finally {
    client.release();
  }
}
