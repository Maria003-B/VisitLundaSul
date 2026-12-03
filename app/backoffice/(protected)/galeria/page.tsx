import Image from "next/image";
import {
  BackofficeStorageNotConfiguredError,
  listGallerySubmissions,
} from "@/app/lib/backoffice-store";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import type { GalleryAdminSubmission } from "@/app/lib/backoffice-models";
import { reviewGallerySubmissionAction } from "../actions";
import { formatBackofficeDate } from "../format";
import styles from "../../backoffice.module.css";

type GalleryStatus = "Em revisão" | "Publicado" | "Rejeitada";
const statuses: GalleryStatus[] = ["Em revisão", "Publicado", "Rejeitada"];
const categoryLabels: Record<string, string> = {
  nature: "Destinos turísticos",
  culture: "Cultura e tradições",
  investment: "Oportunidades de investimento",
  food: "Gastronomia",
  industry: "Vida e actividade",
};

export const metadata = { title: "Galeria | Backoffice VisitLundaSul" };

export default async function BackofficeGalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; guardado?: string; erro?: string }>;
}) {
  await requireBackofficeAdmin();
  const params = await searchParams;
  const selectedStatus = statuses.find((status) => status === params.estado) ?? "Em revisão";
  let submissions: GalleryAdminSubmission[] | null = null;
  let storageConfigured = true;
  try {
    submissions = await listGallerySubmissions(selectedStatus);
  } catch (error) {
    if (!(error instanceof BackofficeStorageNotConfiguredError)) throw error;
    storageConfigured = false;
  }

  return (
    <>
      <h1 className={styles.pageHeading}>Galeria</h1>
      <p className={styles.pageIntro}>
        Reveja os conteúdos recebidos antes de os publicar na galeria.
      </p>
      {params.guardado === "1" && (
        <p className={styles.notice} role="status">A alteração da galeria foi guardada.</p>
      )}
      {params.erro && (
        <p className={styles.notice} role="alert">
          {params.erro === "limite-destaques"
            ? "A galeria permite até cinco imagens em destaque."
            : "Não foi possível concluir a acção. Actualize a lista e tente novamente."}
        </p>
      )}
      {!storageConfigured && (
        <p className={styles.notice} role="alert">
          O armazenamento ainda não está configurado. Defina `DATABASE_URL` e execute as migrações.
        </p>
      )}
      <nav className={styles.statusFilters} aria-label="Filtrar submissões da galeria">
        {statuses.map((status) => (
          <a
            key={status}
            className={selectedStatus === status ? styles.statusFilterActive : styles.statusFilter}
            href={`/backoffice/galeria?estado=${encodeURIComponent(status)}`}
            aria-current={selectedStatus === status ? "page" : undefined}
          >
            {status}
          </a>
        ))}
      </nav>

      {storageConfigured && submissions?.length ? (
        <div className={styles.galleryReviewList}>
          {submissions.map((submission) => {
            const previewUrl = submission.hasFile
              ? `/api/backoffice/galeria/${encodeURIComponent(submission.id)}/media`
              : submission.externalUrl || submission.coverImage;
            return (
              <article className={styles.galleryReviewCard} key={submission.id}>
                <div className={styles.galleryReviewPreview}>
                  {submission.format === "video" ? (
                    <video
                      className={styles.galleryPreview}
                      controls
                      preload="metadata"
                      poster={submission.coverImage}
                      src={previewUrl}
                    >
                      O navegador não suporta a reprodução deste vídeo.
                    </video>
                  ) : (
                    <Image
                      className={styles.galleryPreview}
                      src={previewUrl}
                      alt={`Pré-visualização: ${submission.title}`}
                      width={720}
                      height={480}
                      quality={90}
                      unoptimized
                    />
                  )}
                </div>
                <div className={styles.galleryReviewDetails}>
                  <div className={styles.galleryReviewHeading}>
                    <h2>{submission.title}</h2>
                    <span className={styles.statusTag}>{submission.status}</span>
                  </div>
                  <dl className={styles.galleryMetadata}>
                    <div><dt>Legenda</dt><dd>{submission.caption}</dd></div>
                    <div><dt>Créditos</dt><dd>{submission.credit || "Não indicado"}</dd></div>
                    <div><dt>Município</dt><dd>{submission.municipality}</dd></div>
                    <div><dt>Categoria</dt><dd>{categoryLabels[submission.category] ?? submission.category}</dd></div>
                    <div><dt>Formato</dt><dd>{submission.format === "photo" ? "Fotografia" : "Vídeo"}</dd></div>
                    <div><dt>Recebido</dt><dd>{formatBackofficeDate(submission.submittedAt)}</dd></div>
                    {submission.rejectionReason && (
                      <div><dt>Motivo da rejeição</dt><dd>{submission.rejectionReason}</dd></div>
                    )}
                  </dl>
                  {submission.status === "Em revisão" && (
                    <div className={styles.actions}>
                      <form action={reviewGallerySubmissionAction}>
                        <input type="hidden" name="id" value={submission.id} />
                        <button className={styles.primaryButton} name="action" value="approve" type="submit">
                          Aprovar
                        </button>
                      </form>
                      <form className={styles.rejectForm} action={reviewGallerySubmissionAction}>
                        <input type="hidden" name="id" value={submission.id} />
                        <label className={styles.field}>
                          Motivo (opcional)
                          <input name="reason" maxLength={1000} />
                        </label>
                        <button className={styles.dangerButton} name="action" value="reject" type="submit">
                          Rejeitar
                        </button>
                      </form>
                    </div>
                  )}
                  {submission.status === "Publicado" && (
                    <form className={styles.actions} action={reviewGallerySubmissionAction}>
                      <input type="hidden" name="id" value={submission.id} />
                      <button className={styles.secondaryButton} name="action" value="feature" type="submit">
                        {submission.featured ? "Retirar destaque" : "Destacar"}
                      </button>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : storageConfigured ? (
        <p className={styles.emptyState}>
          {selectedStatus === "Em revisão"
            ? "Não há conteúdos da galeria à espera de revisão."
            : `Não há conteúdos com o estado “${selectedStatus}”.`}
        </p>
      ) : null}
    </>
  );
}
