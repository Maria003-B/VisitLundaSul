import Link from "next/link";
import {
  BackofficeStorageNotConfiguredError,
  getBackofficeOverview,
} from "@/app/lib/backoffice-store";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import type { BackofficeOverview } from "@/app/lib/backoffice-models";
import styles from "../../backoffice.module.css";
import { formatBackofficeDate, investDeskNatureLabels } from "../format";

export const metadata = { title: "Painel | Backoffice VisitLundaSul" };

export default async function BackofficeDashboardPage() {
  await requireBackofficeAdmin();
  let overview: BackofficeOverview | null = null;
  let storageConfigured = true;
  try {
    overview = await getBackofficeOverview();
  } catch (error) {
    if (!(error instanceof BackofficeStorageNotConfiguredError)) throw error;
    storageConfigured = false;
  }

  return (
    <>
      <h1 className={styles.pageHeading}>Painel</h1>
      {!storageConfigured && (
        <p className={styles.notice} role="alert">
          O armazenamento ainda não está configurado. Defina `DATABASE_URL` e execute as migrações para carregar os pedidos e conteúdos.
        </p>
      )}
      <div className={styles.cardGrid}>
        <article className={styles.metricCard}>
          <span>Pedidos novos</span>
          <strong>{overview?.newInvestRequests ?? "—"}</strong>
        </article>
        <article className={styles.metricCard}>
          <span>Imagens em revisão</span>
          <strong>{overview?.galleryUnderReview ?? "—"}</strong>
        </article>
        <article className={styles.metricCard}>
          <span>Total de pedidos Invest Desk</span>
          <strong>{overview?.totalInvestRequests ?? "—"}</strong>
        </article>
      </div>
      <section className={styles.panelCard} aria-labelledby="latest-requests-title">
        <h2 id="latest-requests-title">Últimos 5 pedidos</h2>
        {!storageConfigured ? (
          <p className={styles.emptyState}>Os pedidos ficam disponíveis após configurar o armazenamento.</p>
        ) : overview?.recentRequests.length ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Referência</th>
                  <th scope="col">Data</th>
                  <th scope="col">Nome</th>
                  <th scope="col">Natureza</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                {overview.recentRequests.map((request) => (
                  <tr key={request.reference}>
                    <td>
                      <Link href={`/backoffice/pedidos-invest-desk/${encodeURIComponent(request.reference)}`}>
                        {request.reference}
                      </Link>
                    </td>
                    <td>{formatBackofficeDate(request.submittedAt)}</td>
                    <td>{request.fullName}</td>
                    <td>{investDeskNatureLabels[request.nature] ?? request.nature}</td>
                    <td>{request.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.emptyState}>Ainda não existem pedidos Invest Desk.</p>
        )}
      </section>
    </>
  );
}
