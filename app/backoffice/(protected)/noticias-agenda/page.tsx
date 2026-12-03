import Link from "next/link";
import {
  BackofficeStorageNotConfiguredError,
  listBackofficeContent,
} from "@/app/lib/backoffice-store";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import { backofficeContentStatuses } from "@/app/lib/backoffice-models";
import type {
  BackofficeContentEntry,
  BackofficeContentKind,
} from "@/app/lib/backoffice-models";
import { formatBackofficeDate } from "../format";
import styles from "../../backoffice.module.css";

export const metadata = { title: "Notícias e Agenda | Backoffice VisitLundaSul" };

export default async function BackofficeNewsEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; guardado?: string; erro?: string }>;
}) {
  await requireBackofficeAdmin();
  const params = await searchParams;
  const status = backofficeContentStatuses.find((item) => item === params.estado);
  let items: BackofficeContentEntry[] | null = null;
  let storageConfigured = true;
  try {
    const [news, events] = await Promise.all([
      listBackofficeContent({ kind: "news", status }),
      listBackofficeContent({ kind: "event", status }),
    ]);
    items = [...news, ...events].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    if (!(error instanceof BackofficeStorageNotConfiguredError)) throw error;
    storageConfigured = false;
  }

  const createLink = (kind: BackofficeContentKind) =>
    `/backoffice/conteudos/novo?tipo=${kind}`;
  return (
    <>
      <h1 className={styles.pageHeading}>Notícias e Agenda</h1>
      <p className={styles.pageIntro}>Crie e actualize notícias e eventos, guardando rascunhos ou publicando quando estiverem prontos.</p>
      {params.guardado && <p className={styles.notice} role="status">O conteúdo foi guardado.</p>}
      {params.erro && <p className={styles.notice} role="alert">Não foi possível concluir a operação pedida.</p>}
      {!storageConfigured && (
        <p className={styles.notice} role="alert">O armazenamento ainda não está configurado. Defina `DATABASE_URL` e execute as migrações.</p>
      )}
      <div className={styles.actions}>
        <Link className={styles.primaryButton} href={createLink("news")}>Criar notícia</Link>
        <Link className={styles.secondaryButton} href={createLink("event")}>Criar evento</Link>
      </div>
      <form className={styles.statusFilterForm} action="/backoffice/noticias-agenda">
        <label className={styles.field}>
          Filtrar por estado
          <select name="estado" defaultValue={status ?? ""}>
            <option value="">Todos os estados</option>
            {backofficeContentStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <button className={styles.secondaryButton} type="submit">Filtrar</button>
      </form>
      {storageConfigured && items?.length ? (
        <div className={styles.contentList}>
          {items.map((item) => (
            <article className={styles.contentItem} key={item.id}>
              <div>
                <h2>{item.payload.titlePT}</h2>
                <p>{item.kind === "news" ? "Notícia" : "Evento"} · Actualizado em {formatBackofficeDate(item.updatedAt)}</p>
              </div>
              <div className={styles.contentItemActions}>
                <span className={styles.statusTag}>{item.status}</span>
                <Link className={styles.textLink} href={`/backoffice/conteudos/${encodeURIComponent(item.id)}`}>Editar</Link>
              </div>
            </article>
          ))}
        </div>
      ) : storageConfigured ? (
        <p className={styles.emptyState}>Não há notícias ou eventos neste estado.</p>
      ) : null}
    </>
  );
}
