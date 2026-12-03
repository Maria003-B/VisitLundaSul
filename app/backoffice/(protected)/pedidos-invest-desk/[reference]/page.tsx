import Link from "next/link";
import { notFound } from "next/navigation";
import { updateInvestDeskStatusAction } from "../../actions";
import { investDeskStatuses } from "@/app/lib/invest-desk";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import {
  getInvestDeskStatusHistory,
  findInvestDeskAdminRequest,
} from "@/app/lib/backoffice-store";
import { displayValue, formatBackofficeDate, investDeskNatureLabels } from "../../format";
import styles from "../../../backoffice.module.css";

export const metadata = { title: "Detalhe do pedido | Backoffice VisitLundaSul" };

export default async function InvestDeskRequestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ guardado?: string }>;
}) {
  await requireBackofficeAdmin();
  const [{ reference }, query] = await Promise.all([params, searchParams]);
  const request = await findInvestDeskAdminRequest(reference);
  if (!request) notFound();

  const history = await getInvestDeskStatusHistory(reference);
  return (
    <>
      <p><Link className={styles.textLink} href="/backoffice/pedidos-invest-desk">← Voltar aos pedidos</Link></p>
      <h1 className={styles.pageHeading}>Pedido {request.reference}</h1>
      {query.guardado === "1" && (
        <p className={styles.notice} role="status">O estado do pedido foi actualizado.</p>
      )}
      <section className={styles.detailCard} aria-labelledby="request-data-heading">
        <h2 id="request-data-heading">Dados do pedido</h2>
        <dl className={styles.detailList}>
          <div><dt>Referência</dt><dd>{request.reference}</dd></div>
          <div><dt>Data de recepção</dt><dd>{formatBackofficeDate(request.submittedAt)}</dd></div>
          <div><dt>Nome</dt><dd>{request.fullName}</dd></div>
          <div><dt>Instituição</dt><dd>{displayValue(request.institution)}</dd></div>
          <div><dt>E-mail</dt><dd><a href={`mailto:${request.email}`}>{request.email}</a></dd></div>
          <div><dt>Telefone</dt><dd><a href={`tel:${request.phone}`}>{request.phone}</a></dd></div>
          <div><dt>Natureza do pedido</dt><dd>{investDeskNatureLabels[request.nature] ?? request.nature}</dd></div>
          <div><dt>Sector</dt><dd>{request.sector}</dd></div>
          <div><dt>Município</dt><dd>{request.municipality}</dd></div>
          <div><dt>País</dt><dd>{displayValue(request.country)}</dd></div>
          <div><dt>Montante indicado</dt><dd>{displayValue(request.amount)}</dd></div>
          <div className={styles.fieldWide}><dt>Descrição</dt><dd className={styles.requestDescription}>{request.description}</dd></div>
          <div><dt>Estado actual</dt><dd><span className={styles.statusTag}>{request.status}</span></dd></div>
        </dl>
        <form className={styles.statusForm} action={updateInvestDeskStatusAction}>
          <input type="hidden" name="reference" value={request.reference} />
          <label className={styles.field} htmlFor="request-status">
            Actualizar estado
            <select id="request-status" name="status" defaultValue={request.status}>
              {investDeskStatuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>
          <button className={styles.primaryButton} type="submit">Guardar estado</button>
        </form>
      </section>

      <section className={styles.panelCard} aria-labelledby="status-history-heading">
        <h2 id="status-history-heading">Histórico de estados</h2>
        {history.length ? (
          <ol className={styles.historyList}>
            {history.map((item, index) => (
              <li key={`${item.changedAt}-${index}`}>
                <strong>{item.previousStatus} → {item.nextStatus}</strong>
                <span>{formatBackofficeDate(item.changedAt)} · {item.changedBy}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.emptyState}>Ainda não foram registadas alterações de estado.</p>
        )}
      </section>
    </>
  );
}
