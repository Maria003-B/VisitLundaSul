import { backofficeContentKinds, type BackofficeContentKind } from "@/app/lib/backoffice-models";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import { isBackofficeStorageConfigured } from "@/app/lib/backoffice-store";
import { ContentForm } from "../../content-form";
import styles from "../../../backoffice.module.css";

export const metadata = { title: "Novo conteúdo | Backoffice VisitLundaSul" };

export default async function NewBackofficeContentPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; erro?: string }>;
}) {
  await requireBackofficeAdmin();
  const params = await searchParams;
  const kind =
    backofficeContentKinds.find((candidate) => candidate === params.tipo) ??
    ("destination" satisfies BackofficeContentKind);

  return (
    <>
      <h1 className={styles.pageHeading}>
        Criar {kind === "news" ? "notícia" : kind === "event" ? "evento" : kind === "destination" ? "destino" : kind === "business" ? "empresa" : "ficha de investimento"}
      </h1>
      <p className={styles.pageIntro}>
        Preencha apenas informação que possa ser publicada. Campos em inglês são opcionais.
      </p>
      {isBackofficeStorageConfigured() ? (
        <ContentForm
          initialKind={kind}
          error={params.erro === "publicacao" ? "publicacao" : params.erro}
        />
      ) : (
        <p className={styles.notice} role="alert">
          O armazenamento ainda não está configurado. Defina `DATABASE_URL` e execute as migrações.
        </p>
      )}
    </>
  );
}
