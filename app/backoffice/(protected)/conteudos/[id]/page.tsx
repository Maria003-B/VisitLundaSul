import { notFound } from "next/navigation";
import {
  BackofficeStorageNotConfiguredError,
  findBackofficeContent,
} from "@/app/lib/backoffice-store";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import type { BackofficeContentEntry } from "@/app/lib/backoffice-models";
import { ContentForm } from "../../content-form";
import styles from "../../../backoffice.module.css";

export const metadata = { title: "Editar conteúdo | Backoffice VisitLundaSul" };

export default async function EditBackofficeContentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string }>;
}) {
  await requireBackofficeAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  let entry: BackofficeContentEntry | null = null;
  try {
    entry = await findBackofficeContent(id);
  } catch (error) {
    if (!(error instanceof BackofficeStorageNotConfiguredError)) throw error;
    return (
      <>
        <h1 className={styles.pageHeading}>Editar conteúdo</h1>
        <p className={styles.notice} role="alert">
          O armazenamento ainda não está configurado. Defina `DATABASE_URL` e execute as migrações.
        </p>
      </>
    );
  }
  if (!entry) notFound();

  return (
    <>
      <h1 className={styles.pageHeading}>Editar conteúdo</h1>
      <ContentForm
        entry={entry}
        initialKind={entry.kind}
        error={query.erro === "publicacao" ? "publicacao" : query.erro}
      />
    </>
  );
}
