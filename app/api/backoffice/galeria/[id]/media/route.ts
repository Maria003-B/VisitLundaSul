import {
  getGallerySubmissionMedia,
  isBackofficeStorageConfigured,
} from "@/app/lib/backoffice-store";
import { getBackofficeApiAuthorization } from "@/app/lib/backoffice-auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authorization = await getBackofficeApiAuthorization();
  if (!authorization.admin) {
    return Response.json(
      { ok: false, code: authorization.status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN" },
      { status: authorization.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return new Response(null, { status: 404 });
  }
  if (!isBackofficeStorageConfigured()) {
    return Response.json(
      { ok: false, code: "STORAGE_NOT_CONFIGURED" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const media = await getGallerySubmissionMedia(id);
  if (!media) return new Response(null, { status: 404 });
  return new Response(media.body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": media.contentType,
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
