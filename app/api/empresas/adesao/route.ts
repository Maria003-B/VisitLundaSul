import { businessRegistrationSchema } from "@/app/lib/business-registration";
import {
  BackofficeStorageNotConfiguredError,
  saveBackofficeContent,
} from "@/app/lib/backoffice-store";
import {
  getRateLimitRetryAfter,
  isRequestBodyTooLargeError,
  readJsonBody,
} from "@/app/lib/submit-route";
import {
  getBackofficeApiAuthorization,
  isSameOriginMutation,
} from "@/app/lib/backoffice-auth";

const MAX_BODY_BYTES = 16_384;

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const authorization = await getBackofficeApiAuthorization();
  if (!authorization.admin) {
    return jsonResponse(
      { ok: false, code: authorization.status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN" },
      authorization.status,
    );
  }
  if (!isSameOriginMutation(request)) {
    return jsonResponse({ ok: false, code: "INVALID_ORIGIN" }, 403);
  }

  const contentLengthHeader = request.headers.get("content-length");
  const contentLength =
    contentLengthHeader === null ? null : Number(contentLengthHeader);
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
    return Response.json(
      { ok: false, code: "RATE_LIMITED" },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(retryAfter),
        },
      },
    );
  }

  let input: unknown;
  try {
    ({ value: input } = await readJsonBody(request, MAX_BODY_BYTES));
  } catch (error) {
    return jsonResponse(
      {
        ok: false,
        code: isRequestBodyTooLargeError(error) ? "TOO_LARGE" : "INVALID_JSON",
      },
      isRequestBodyTooLargeError(error) ? 413 : 400,
    );
  }

  const parsed = businessRegistrationSchema.safeParse(input);
  if (!parsed.success) {
    return jsonResponse({ ok: false, code: "INVALID_REQUEST" }, 400);
  }

  try {
    await saveBackofficeContent({
      kind: "business",
      status: "Em revisão",
      actor: "Submissão pública — Directório Empresarial",
      payload: {
        titlePT: parsed.data.companyName,
        titleEN: "",
        summaryPT: parsed.data.description,
        summaryEN: "",
        category: parsed.data.sector,
        municipality: parsed.data.municipality,
        image: "",
        date: "",
        venuePT: "",
        venueEN: "",
        sourceName: "",
        sourceUrl: "",
        businessProductsServices: parsed.data.productsAndServices,
        businessPhone: parsed.data.phone,
        businessEmail: parsed.data.email,
        businessWebsite: parsed.data.website,
        businessTerritorialSeal: parsed.data.territorialSeal,
      },
    });
  } catch (error) {
    if (error instanceof BackofficeStorageNotConfiguredError) {
      return jsonResponse({ ok: false, code: "STORAGE_NOT_CONFIGURED" }, 503);
    }

    console.error("Business directory submission could not be stored", error);
    return jsonResponse({ ok: false, code: "STORAGE_UNAVAILABLE" }, 503);
  }

  return jsonResponse({ ok: true, status: "Em revisão" }, 201);
}
