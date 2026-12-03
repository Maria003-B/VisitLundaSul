import { getGallerySubmissionMedia } from "@/app/lib/backoffice-store";
import { isBackofficeStorageConfigured } from "@/app/lib/backoffice-store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return new Response(null, { status: 404 });
  }
  if (!isBackofficeStorageConfigured()) {
    return new Response(null, { status: 404 });
  }

  const media = await getGallerySubmissionMedia(id, true);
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
