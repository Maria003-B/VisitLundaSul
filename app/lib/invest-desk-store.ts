import { Pool } from "pg";
import { normalizeInvestDeskStatus } from "@/app/lib/invest-desk";
import type {
  InvestDeskRequestInput,
  InvestDeskRequestSummary,
  InvestDeskStatus,
} from "@/app/lib/invest-desk";

declare global {
  var investDeskPool: Pool | undefined;
}

export class InvestDeskStorageNotConfiguredError extends Error {}
export class InvestDeskReferenceCapacityError extends Error {}

function getPool() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new InvestDeskStorageNotConfiguredError(
      "DATABASE_URL is required for Invest Desk requests.",
    );
  }

  if (!globalThis.investDeskPool) {
    globalThis.investDeskPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }

  return globalThis.investDeskPool;
}

export async function createInvestDeskRequest(
  request: InvestDeskRequestInput,
): Promise<InvestDeskRequestSummary> {
  const client = await getPool().connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const year = new Date().getUTCFullYear();
    const counter = await client.query<{ last_value: number }>(
      `INSERT INTO invest_request_counters (request_year, last_value)
       VALUES ($1, 1)
       ON CONFLICT (request_year)
       DO UPDATE SET last_value = invest_request_counters.last_value + 1
       WHERE invest_request_counters.last_value < 9999
       RETURNING last_value`,
      [year],
    );

    const sequence = counter.rows[0]?.last_value;
    if (sequence === undefined) {
      throw new InvestDeskReferenceCapacityError(
        `No more Invest Desk references are available for ${year}.`,
      );
    }

    const reference = `VLS-INV-${year}-${String(sequence).padStart(4, "0")}`;
    const inserted = await client.query<{ submitted_at: Date }>(
      `INSERT INTO invest_requests (
         reference, request_year, nature, sector, full_name, institution,
         email, phone, municipality, country, amount, description, consent,
         status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING created_at AS submitted_at`,
      [
        reference,
        year,
        request.nature,
        request.sector,
        request.fullName,
        request.institution,
        request.email,
        request.phone,
        request.municipality,
        request.country,
        request.amount,
        request.description,
        request.consent,
        "Recebido" satisfies InvestDeskStatus,
      ],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      reference,
      submittedAt: inserted.rows[0].submitted_at.toISOString(),
      nature: request.nature,
      status: "Recebido",
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Invest Desk transaction rollback failed", rollbackError);
      }
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function findInvestDeskRequest(
  reference: string,
): Promise<InvestDeskRequestSummary | null> {
  const result = await getPool().query<{
    reference: string;
    submitted_at: Date;
    nature: InvestDeskRequestSummary["nature"];
    status: string;
  }>(
    `SELECT reference, created_at AS submitted_at, nature, status
     FROM invest_requests
     WHERE reference = $1`,
    [reference],
  );
  const request = result.rows[0];
  if (!request) return null;

  return {
    reference: request.reference,
    submittedAt: request.submitted_at.toISOString(),
    nature: request.nature,
    status: normalizeInvestDeskStatus(request.status),
  };
}
