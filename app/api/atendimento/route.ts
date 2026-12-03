import {
  isInvestDeskReference,
  parseInvestDeskRequest,
} from "@/app/lib/invest-desk";
import {
  createInvestDeskRequest,
  findInvestDeskRequest,
  InvestDeskReferenceCapacityError,
  InvestDeskStorageNotConfiguredError,
} from "@/app/lib/invest-desk-store";
import {
  getRateLimitRetryAfter,
  isRequestBodyTooLargeError,
  readJsonBody,
} from "@/app/lib/submit-route";

const MAX_BODY_BYTES = 16_384;

function jsonResponse(body: unknown, status = 200, headers?: HeadersInit) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", "no-store");
  return Response.json(body, { status, headers: responseHeaders });
}

function storageError(error: unknown) {
  if (error instanceof InvestDeskStorageNotConfiguredError) {
    return jsonResponse({ ok: false, code: "STORAGE_NOT_CONFIGURED" }, 503);
  }
  if (error instanceof InvestDeskReferenceCapacityError) {
    return jsonResponse({ ok: false, code: "REFERENCE_CAPACITY_REACHED" }, 503);
  }

  console.error("Invest Desk database operation failed", error);
  return jsonResponse({ ok: false, code: "STORAGE_UNAVAILABLE" }, 503);
}

export async function POST(request: Request) {
  const contentLengthHeader = request.headers.get("content-length");
  const contentLength = contentLengthHeader === null ? null : Number(contentLengthHeader);
  if (
    contentLength !== null &&
    (!Number.isSafeInteger(contentLength) ||
      contentLength < 0 ||
      contentLength > MAX_BODY_BYTES)
  ) {
    return jsonResponse({ ok: false, code: "TOO_LARGE" }, 413);
  }

  const retryAfter = getRateLimitRetryAfter(request);
  if (retryAfter !== null) {
    return jsonResponse(
      { ok: false, code: "RATE_LIMITED" },
      429,
      { "Retry-After": String(retryAfter) },
    );
  }

  let input: unknown;
  let bytesRead: number;
  try {
    ({ value: input, bytesRead } = await readJsonBody(request, MAX_BODY_BYTES));
  } catch (error) {
    return jsonResponse(
      { ok: false, code: isRequestBodyTooLargeError(error) ? "TOO_LARGE" : "INVALID_JSON" },
      isRequestBodyTooLargeError(error) ? 413 : 400,
    );
  }

  if (bytesRead > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, code: "TOO_LARGE" }, 413);
  }

  const submission = parseInvestDeskRequest(input);
  if (!submission) {
    return jsonResponse({ ok: false, code: "INVALID_REQUEST" }, 400);
  }

  try {
    const result = await createInvestDeskRequest(submission);
    return jsonResponse({ ok: true, request: result }, 201);
  } catch (error) {
    return storageError(error);
  }
}

export async function GET(request: Request) {
  const retryAfter = getRateLimitRetryAfter(request);
  if (retryAfter !== null) {
    return jsonResponse(
      { ok: false, code: "RATE_LIMITED" },
      429,
      { "Retry-After": String(retryAfter) },
    );
  }

  const reference = new URL(request.url).searchParams.get("reference")?.trim() ?? "";
  if (!isInvestDeskReference(reference)) {
    return jsonResponse({ ok: false, code: "INVALID_REFERENCE" }, 400);
  }

  try {
    const result = await findInvestDeskRequest(reference);
    return result
      ? jsonResponse({ ok: true, found: true, request: result })
      : jsonResponse({ ok: true, found: false }, 404);
  } catch (error) {
    return storageError(error);
  }
}
