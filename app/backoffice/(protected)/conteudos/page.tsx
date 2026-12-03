import Link from "next/link";
import {
  BackofficeStorageNotConfiguredError,
  listBackofficeContent,
} from "@/app/lib/backoffice-store";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import {
  backofficeContentStatuses,
  type BackofficeContentKind,
} from "@/app/lib/backoffice-models";
import type { BackofficeContentEntry } from "@/app/lib/backoffice-models";
import { formatBackofficeDate } from "../format";
import styles from "../../backoffice.module.css";

export const metadata = { title: "Conteúdos | Backoffice VisitLundaSul" };

const kinds: BackofficeContentKind[] = ["destination", "business", "investment"];
const kindLabels: Record<BackofficeContentKind, string> = {
  news: "Notícia",
  event: "Evento",
  destination: "Destino",
  business: "Empresa",
  investment: "Ficha de investimento",
};

export default async function BackofficeContentPage({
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
    const collections = await Promise.all(
      kinds.map((kind) => listBackofficeContent({ kind, status })),
    );
    items = collections.flat().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    if (!(error instanceof BackofficeStorageNotConfiguredError)) throw error;
    storageConfigured = false;
  }

  return (
    <>
      <h1 className={styles.pageHeading}>Conteúdos</h1>
      <p className={styles.pageIntro}>Gira destinos, empresas e fichas de investimento. Os registos publicados são acrescentados às páginas públicas sem substituir o conteúdo existente.</p>
      {params.guardado && <p className={styles.notice} role="status">O conteúdo foi guardado.</p>}
      {params.erro && <p className={styles.notice} role="alert">Não foi possível concluir a operação pedida.</p>}
      {!storageConfigured && (
        <p className={styles.notice} role="alert">O armazenamento ainda não está configurado. Defina `DATABASE_URL` e execute as migrações.</p>
      )}
      {storageConfigured && (
        <div className={styles.actions}>
          {kinds.map((kind) => (
            <Link
              className={kind === "destination" ? styles.primaryButton : styles.secondaryButton}
              href={`/backoffice/conteudos/novo?tipo=${kind}`}
              key={kind}
            >
              Criar {kindLabels[kind].toLowerCase()}
            </Link>
          ))}
        </div>
      )}
      <form className={styles.statusFilterForm} action="/backoffice/conteudos">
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
                <p>{kindLabels[item.kind]} · Actualizado em {formatBackofficeDate(item.updatedAt)}</p>
              </div>
              <div className={styles.contentItemActions}>
                <span className={styles.statusTag}>{item.status}</span>
                <Link className={styles.textLink} href={`/backoffice/conteudos/${encodeURIComponent(item.id)}`}>Editar</Link>
              </div>
            </article>
          ))}
        </div>
      ) : storageConfigured ? (
        <p className={styles.emptyState}>Ainda não há conteúdos guardados nesta área.</p>
      ) : null}
    </>
  );
}
