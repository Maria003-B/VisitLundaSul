import Link from "next/link";
import { investDeskStatuses } from "@/app/lib/invest-desk";
import {
  BackofficeStorageNotConfiguredError,
  listInvestDeskRequests,
} from "@/app/lib/backoffice-store";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import {
  type InvestDeskAdminRequest,
} from "@/app/lib/backoffice-models";
import { formatBackofficeDate, investDeskNatureLabels } from "../format";
import styles from "../../backoffice.module.css";

export const metadata = { title: "Pedidos Invest Desk | Backoffice VisitLundaSul" };

export default async function InvestDeskRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; estado?: string; erro?: string }>;
}) {
  await requireBackofficeAdmin();
  const params = await searchParams;
  const selectedStatus = investDeskStatuses.find((status) => status === params.estado) ?? "";
  let requests: InvestDeskAdminRequest[] | null = null;
  let storageConfigured = true;
  try {
    requests = await listInvestDeskRequests({
      query: params.q,
      status: selectedStatus,
    });
  } catch (error) {
    if (!(error instanceof BackofficeStorageNotConfiguredError)) throw error;
    storageConfigured = false;
  }

  return (
    <>
      <h1 className={styles.pageHeading}>Pedidos Invest Desk</h1>
      {params.erro === "nao-encontrado" && (
        <p className={styles.notice} role="alert">O pedido indicado já não está disponível.</p>
      )}
      {!storageConfigured && (
        <p className={styles.notice} role="alert">
          O armazenamento ainda não está configurado. Defina `DATABASE_URL` e execute as migrações.
        </p>
      )}
      <form className={styles.filterRow} action="/backoffice/pedidos-invest-desk">
        <label className={styles.field}>
          Pesquisar por referência, nome ou município
          <input type="search" name="q" defaultValue={params.q ?? ""} />
        </label>
        <label className={styles.field}>
          Estado
          <select name="estado" defaultValue={selectedStatus}>
            <option value="">Todos os estados</option>
            {investDeskStatuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
        <div className={styles.fieldWide}>
          <button className={styles.primaryButton} type="submit">Pesquisar</button>
        </div>
      </form>

      {storageConfigured && requests?.length ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Referência</th>
                <th scope="col">Data</th>
                <th scope="col">Nome</th>
                <th scope="col">Natureza do pedido</th>
                <th scope="col">Município</th>
                <th scope="col">Estado</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.reference}>
                  <td>
                    <Link href={`/backoffice/pedidos-invest-desk/${encodeURIComponent(request.reference)}`}>
                      {request.reference}
                    </Link>
                  </td>
                  <td>{formatBackofficeDate(request.submittedAt)}</td>
                  <td>{request.fullName}</td>
                  <td>{investDeskNatureLabels[request.nature] ?? request.nature}</td>
                  <td>{request.municipality}</td>
                  <td>{request.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : storageConfigured ? (
        <p className={styles.emptyState}>Não há pedidos que correspondam à pesquisa.</p>
      ) : null}
    </>
  );
}
