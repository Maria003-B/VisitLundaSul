import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import {
  createGallerySubmission,
  isBackofficeStorageConfigured,
} from "@/app/lib/backoffice-store";
import {
  getBackofficeAdmin,
  type BackofficeAdmin,
} from "@/app/lib/backoffice-auth";
import { parseSubmission } from "./submissions";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const MAX_TRACKED_CLIENTS = 5000;
const MAX_REQUEST_BODY_BYTES = 70 * 1024 * 1024;
const MAX_STANDARD_SUBMISSION_BYTES = 16_384;
const rateLimitBuckets = new Map<string, { startedAt: number; count: number }>();

class RequestBodyTooLargeError extends Error {}

export function isRequestBodyTooLargeError(error: unknown) {
  return error instanceof RequestBodyTooLargeError;
}

export async function readJsonBody(
  request: Request,
  maxBytes = MAX_REQUEST_BODY_BYTES,
) {
  if (!request.body) throw new SyntaxError("Request body is missing");

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytesRead = 0;
  let jsonText = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      bytesRead += value.byteLength;
      if (bytesRead > maxBytes) {
        await reader.cancel();
        throw new RequestBodyTooLargeError();
      }

      jsonText += decoder.decode(value, { stream: true });
    }

    jsonText += decoder.decode();
    return { value: JSON.parse(jsonText) as unknown, bytesRead };
  } finally {
    reader.releaseLock();
  }
}

function getClientIp(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate = realIp || forwardedIp || "";
  return isIP(candidate) ? candidate : "unknown";
}

export function getRateLimitRetryAfter(request: Request, identity?: string) {
  const now = Date.now();
  const key = identity ?? getClientIp(request);
  const current = rateLimitBuckets.get(key);

  if (current && now - current.startedAt < RATE_LIMIT_WINDOW_MS) {
    if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
      return Math.ceil((RATE_LIMIT_WINDOW_MS - (now - current.startedAt)) / 1000);
    }

    current.count += 1;
    return null;
  }

  if (!current && rateLimitBuckets.size >= MAX_TRACKED_CLIENTS) {
    for (const [bucketKey, bucket] of rateLimitBuckets) {
      if (now - bucket.startedAt >= RATE_LIMIT_WINDOW_MS) rateLimitBuckets.delete(bucketKey);
    }
    if (rateLimitBuckets.size >= MAX_TRACKED_CLIENTS) return 60;
  }

  rateLimitBuckets.set(key, { startedAt: now, count: 1 });
  return null;
}

function jsonError(code: string, status: number, headers?: HeadersInit) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", "no-store");
  return Response.json({ ok: false, code }, { status, headers: responseHeaders });
}

function galleryStoredResponse(reference: string, remoteError?: string) {
  if (remoteError) {
    console.error(`Gallery submission stored locally; remote delivery failed: ${remoteError}`);
  }
  return Response.json(
    { ok: true, received: true, reference },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function handleSubmission(
  request: Request,
  requiredType?: "contact" | "newsletter" | "gallery",
  admin?: BackofficeAdmin,
) {
  const requestAdmin = admin ?? await getBackofficeAdmin();
  const contentLengthHeader = request.headers.get("content-length");
  const contentLength = contentLengthHeader === null ? null : Number(contentLengthHeader);
  if (
    (contentLength !== null && (!Number.isSafeInteger(contentLength) || contentLength < 0)) ||
    (contentLength !== null && contentLength > MAX_REQUEST_BODY_BYTES)
  ) {
    return jsonError("TOO_LARGE", 413);
  }

  const retryAfter = getRateLimitRetryAfter(request, requestAdmin?.email);
  if (retryAfter !== null) {
    return jsonError("RATE_LIMITED", 429, { "Retry-After": String(retryAfter) });
  }

  let input: unknown;
  let bytesRead: number;
  try {
    ({ value: input, bytesRead } = await readJsonBody(request));
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      return jsonError("TOO_LARGE", 413);
    }
    return jsonError("INVALID_JSON", 400);
  }

  const galleryAdmin = requestAdmin;
  let approveImmediately = false;
  const isGalleryRequest =
    requiredType === "gallery" ||
    (typeof input === "object" && input !== null &&
      "type" in input && input.type === "gallery");
  if (isGalleryRequest) {
    if (!galleryAdmin) return jsonError("UNAUTHENTICATED", 401);
    const approvalValue =
      typeof input === "object" && input !== null && "approveImmediately" in input
        ? input.approveImmediately
        : false;
    if (typeof approvalValue !== "boolean") {
      return jsonError("INVALID_SUBMISSION", 400);
    }
    approveImmediately = approvalValue;
  }
  const submission = parseSubmission(input);
  if (!submission || (requiredType && submission.type !== requiredType)) {
    return jsonError("INVALID_SUBMISSION", 400);
  }
  if (submission.type === "gallery" && !galleryAdmin) {
    return jsonError("UNAUTHENTICATED", 401);
  }
  if (submission.type !== "gallery" && bytesRead > MAX_STANDARD_SUBMISSION_BYTES) {
    return jsonError("TOO_LARGE", 413);
  }

  let galleryReference: string | null = null;
  if (submission.type === "gallery") {
    if (!galleryAdmin) return jsonError("UNAUTHENTICATED", 401);
    if (isBackofficeStorageConfigured()) {
      try {
        galleryReference = await createGallerySubmission(
          submission,
          galleryAdmin.email,
          approveImmediately,
        );
      } catch (error) {
        console.error("Gallery submission could not be stored for review", error);
        return jsonError("STORAGE_UNAVAILABLE", 503);
      }
    }
  }

  const receiverUrl = process.env.VISITLUNDASUL_SUBMISSIONS_URL?.trim();
  if (!receiverUrl) {
    if (galleryReference) return galleryStoredResponse(galleryReference);
    return jsonError("RECEIVER_NOT_CONFIGURED", 503);
  }

  let receiver: URL;
  try {
    receiver = new URL(receiverUrl);
  } catch {
    if (galleryReference) {
      return galleryStoredResponse(galleryReference, "receiver URL is invalid");
    }
    return jsonError("RECEIVER_MISCONFIGURED", 503);
  }

  const localHost = ["localhost", "127.0.0.1", "[::1]"].includes(receiver.hostname);
  if (
    receiver.username ||
    receiver.password ||
    (receiver.protocol !== "https:" &&
      !(receiver.protocol === "http:" && localHost))
  ) {
    if (galleryReference) {
      return galleryStoredResponse(galleryReference, "receiver URL is not allowed");
    }
    return jsonError("RECEIVER_MISCONFIGURED", 503);
  }

  const reference = randomUUID();
  const headers = new Headers({ "Content-Type": "application/json" });
  headers.set("X-Request-Id", reference);
  const token = process.env.VISITLUNDASUL_SUBMISSIONS_TOKEN?.trim();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(receiver, {
      method: "POST",
      headers,
      body: JSON.stringify(submission),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(submission.type === "gallery" ? 120_000 : 10_000),
    });
  } catch (error) {
    console.error("VisitLundaSul submission receiver request failed", error);
    if (galleryReference) {
      return galleryStoredResponse(galleryReference, "receiver request failed");
    }
    return jsonError("RECEIVER_UNAVAILABLE", 502);
  }

  if (!response.ok) {
    console.error(
      "VisitLundaSul submission receiver rejected a request",
      response.status,
    );
    if (galleryReference) {
      return galleryStoredResponse(galleryReference, "receiver rejected the request");
    }
    return jsonError("RECEIVER_REJECTED", 502);
  }

  let confirmation: unknown;
  try {
    confirmation = await response.json();
  } catch {
    console.error("VisitLundaSul submission receiver sent invalid confirmation");
    if (galleryReference) {
      return galleryStoredResponse(galleryReference, "receiver confirmation was invalid");
    }
    return jsonError("RECEIVER_UNCONFIRMED", 502);
  }

  if (
    typeof confirmation !== "object" ||
    confirmation === null ||
    !("ok" in confirmation) ||
    confirmation.ok !== true
  ) {
    console.error("VisitLundaSul submission receiver did not confirm receipt");
    if (galleryReference) {
      return galleryStoredResponse(galleryReference, "receiver did not confirm receipt");
    }
    return jsonError("RECEIVER_UNCONFIRMED", 502);
  }

  if (
    (submission.type === "contact" || submission.type === "gallery") &&
    !("received" in confirmation && confirmation.received === true)
  ) {
    console.error("VisitLundaSul submission receiver did not confirm receipt");
    return jsonError("RECEIVER_UNCONFIRMED", 502);
  }

  const alreadySubscribed =
    submission.type === "newsletter" &&
    "alreadySubscribed" in confirmation &&
    confirmation.alreadySubscribed === true;
  const subscribed =
    submission.type === "newsletter" &&
    "subscribed" in confirmation &&
    confirmation.subscribed === true;

  if (submission.type === "newsletter" && !alreadySubscribed && !subscribed) {
    console.error("VisitLundaSul newsletter receiver did not confirm registration");
    return jsonError("RECEIVER_UNCONFIRMED", 502);
  }

  if (galleryReference) return galleryStoredResponse(galleryReference);

  return Response.json(
    { ok: true, alreadySubscribed, reference },
    { headers: { "Cache-Control": "no-store" } },
  );
}
