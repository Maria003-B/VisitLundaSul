import {
  getBackofficeApiAuthorization,
  isSameOriginMutation,
} from "@/app/lib/backoffice-auth";
import {
  isBackofficeStorageConfigured,
  registerGalleryUploadAttempt,
} from "@/app/lib/backoffice-store";
import { handleSubmission } from "@/app/lib/submit-route";

function jsonError(code: string, status: number, headers?: HeadersInit) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", "no-store");
  return Response.json({ ok: false, code }, { status, headers: responseHeaders });
}

export async function POST(request: Request) {
  const authorization = await getBackofficeApiAuthorization();
  if (!authorization.admin) {
    return jsonError(
      authorization.status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN",
      authorization.status,
    );
  }

  if (!isSameOriginMutation(request)) return jsonError("INVALID_ORIGIN", 403);
  if (!isBackofficeStorageConfigured()) {
    return jsonError("STORAGE_NOT_CONFIGURED", 503);
  }

  try {
    const retryAfter = await registerGalleryUploadAttempt(authorization.admin.email);
    if (retryAfter !== null) {
      return jsonError("RATE_LIMITED", 429, { "Retry-After": String(retryAfter) });
    }
  } catch (error) {
    console.error("Gallery upload rate limit could not be checked", error);
    return jsonError("STORAGE_UNAVAILABLE", 503);
  }

  return handleSubmission(request, "gallery", authorization.admin);
}
