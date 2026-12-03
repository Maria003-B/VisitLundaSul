import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { getBackofficeAdmin } from "@/app/lib/backoffice-auth";
import { isBackofficeAuthConfigured } from "@/auth";
import { SignInButton } from "./sign-in-button";
import styles from "./backoffice.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "Backoffice | VisitLundaSul",
  robots: { index: false, follow: false },
};

export default async function BackofficeEntryPage({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string; error?: string }>;
}) {
  const admin = await getBackofficeAdmin();
  if (admin) redirect("/backoffice/painel");

  const params = await searchParams;

  return (
    <div className={styles.entryPage}>
      <section className={styles.entryCard} aria-labelledby="backoffice-title">
        <div className={styles.lockIcon} aria-hidden="true">
          <LockKeyhole size={27} />
        </div>
        <p className={styles.entryLabel}>Backoffice Administrativo VisitLundaSul</p>
        <h1 id="backoffice-title">Gestão Editorial, Galeria, Notícias &amp; Invest Desk</h1>
        <p className={styles.entryDescription}>
          Área reservada para gerir pedidos, conteúdos e publicações do portal.
        </p>
        {(params.auth === "failed" || params.error) && (
          <p className={styles.entryMessage} role="alert">
            Não foi possível confirmar o acesso. Utilize a conta institucional autorizada.
          </p>
        )}
        {!isBackofficeAuthConfigured && (
          <p className={styles.entryMessage} role="status">
            A autenticação ainda não está ligada. Configure o acesso institucional para continuar.
          </p>
        )}
        <SignInButton enabled={isBackofficeAuthConfigured} />
        {!isBackofficeAuthConfigured && (
          <p className={styles.entryHint}>Acesso disponível brevemente</p>
        )}
      </section>
    </div>
  );
}
