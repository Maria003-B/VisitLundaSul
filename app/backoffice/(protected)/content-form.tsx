import Link from "next/link";
import {
  backofficeContentStatuses,
  type BackofficeContentEntry,
  type BackofficeContentKind,
} from "@/app/lib/backoffice-models";
import { officialMunicipalityNames } from "@/data/official-municipalities";
import { saveBackofficeContentAction } from "./actions";
import styles from "../backoffice.module.css";

const kindLabels: Record<BackofficeContentKind, string> = {
  news: "Notícia",
  event: "Evento",
  destination: "Destino",
  business: "Empresa",
  investment: "Ficha de investimento",
};

const kindCategories: Record<BackofficeContentKind, { value: string; label: string }[]> = {
  news: [
    { value: "tourism", label: "Turismo" },
    { value: "culture", label: "Cultura" },
    { value: "economy", label: "Economia" },
    { value: "investment", label: "Investimento" },
    { value: "official", label: "Institucional" },
  ],
  event: [
    { value: "cultural", label: "Cultural" },
    { value: "economic", label: "Económico" },
    { value: "tourism", label: "Turismo" },
    { value: "official", label: "Institucional" },
    { value: "sports", label: "Desportivo" },
  ],
  destination: [
    { value: "nature", label: "Natureza" },
    { value: "culture", label: "Cultura" },
    { value: "food", label: "Gastronomia" },
    { value: "industry", label: "Vida e actividade" },
  ],
  business: [
    { value: "tourism", label: "Turismo e hotelaria" },
    { value: "agriculture", label: "Agricultura e agroindústria" },
    { value: "mining", label: "Mineração e recursos" },
    { value: "logistics", label: "Logística e transporte" },
    { value: "culture", label: "Cultura e artesanato" },
    { value: "support", label: "Instituições de apoio" },
  ],
  investment: [
    { value: "tourism", label: "Turismo e hotelaria" },
    { value: "agroindustry", label: "Agricultura e agroindústria" },
    { value: "mining", label: "Recursos minerais" },
    { value: "logistics", label: "Infra-estruturas e logística" },
    { value: "technology", label: "Tecnologia e inovação" },
  ],
};

const blankPayload = {
  titlePT: "",
  titleEN: "",
  summaryPT: "",
  summaryEN: "",
  category: "",
  municipality: "",
  image: "",
  date: "",
  venuePT: "",
  venueEN: "",
  sourceName: "",
  sourceUrl: "",
  businessProductsServices: "",
  businessPhone: "",
  businessEmail: "",
  businessWebsite: "",
  businessTerritorialSeal: false,
};

export function ContentForm({
  entry,
  initialKind,
  error,
}: {
  entry?: BackofficeContentEntry;
  initialKind: BackofficeContentKind;
  error?: string;
}) {
  const kind = entry?.kind ?? initialKind;
  const payload = entry?.payload ?? blankPayload;

  return (
    <section className={styles.formCard}>
      <form action={saveBackofficeContentAction}>
        {entry && <input type="hidden" name="id" value={entry.id} />}
        <input type="hidden" name="kind" value={kind} />
        <div className={styles.formGrid}>
          <p className={styles.contentKindLabel}>Tipo de conteúdo <strong>{kindLabels[kind]}</strong></p>
          <label className={styles.field}>
            Estado editorial
            <select name="status" defaultValue={entry?.status ?? "Rascunho"}>
              {backofficeContentStatuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            {kind === "business" ? "Nome da Empresa / Cooperativa" : "Título (Português)"}
            <input name="titlePT" defaultValue={payload.titlePT} required maxLength={180} />
          </label>
          <label className={styles.field}>
            Título (Inglês)
            <input name="titleEN" defaultValue={payload.titleEN} maxLength={180} />
          </label>
          <label className={`${styles.field} ${styles.fieldWide}`}>
            {kind === "business" ? "Descrição Institucional" : "Resumo (Português)"}
            <textarea name="summaryPT" defaultValue={payload.summaryPT} required maxLength={5000} />
          </label>
          {kind === "business" && (
            <label className={`${styles.field} ${styles.fieldWide}`}>
              Principais Produtos e Serviços
              <textarea
                name="businessProductsServices"
                defaultValue={payload.businessProductsServices}
                maxLength={5000}
              />
            </label>
          )}
          <label className={`${styles.field} ${styles.fieldWide}`}>
            Resumo (Inglês)
            <textarea name="summaryEN" defaultValue={payload.summaryEN} maxLength={5000} />
          </label>
          <label className={styles.field}>
            {kind === "business" ? "Sector" : "Área / categoria"}
            <select name="category" defaultValue={payload.category}>
              <option value="">Seleccione</option>
              {kindCategories[kind].map((category) => (
                <option key={category.value} value={category.value}>{category.label}</option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            Município
            <select name="municipality" defaultValue={payload.municipality}>
              <option value="">{kind === "business" ? "Seleccione" : "Não aplicável"}</option>
              {officialMunicipalityNames.names.map((municipality) => (
                <option key={municipality} value={municipality}>{municipality}</option>
              ))}
            </select>
          </label>
          {kind === "business" && (
            <>
              <label className={styles.field}>
                Telefone / WhatsApp
                <input
                  name="businessPhone"
                  type="tel"
                  defaultValue={payload.businessPhone}
                  maxLength={32}
                />
              </label>
              <label className={styles.field}>
                E-mail Comercial
                <input
                  name="businessEmail"
                  type="email"
                  defaultValue={payload.businessEmail}
                  maxLength={254}
                />
              </label>
              <label className={`${styles.field} ${styles.fieldWide}`}>
                Website / Rede Social
                <input
                  name="businessWebsite"
                  type="url"
                  defaultValue={payload.businessWebsite}
                  maxLength={2000}
                />
              </label>
              <label className={`${styles.field} ${styles.fieldWide} ${styles.checkboxField}`}>
                <input
                  name="businessTerritorialSeal"
                  type="checkbox"
                  defaultChecked={payload.businessTerritorialSeal}
                />
                Candidatura ao selo territorial “Produzido na Lunda Sul”
                <span className={styles.fieldHint}>
                  A candidatura não representa a atribuição do selo.
                </span>
              </label>
            </>
          )}
          <label className={`${styles.field} ${styles.fieldWide}`}>
            Imagem (caminho público ou URL HTTPS)
            <input name="image" type="text" defaultValue={payload.image} maxLength={2000} />
          </label>
          <label className={styles.field}>
            Data (agenda ou notícia)
            <input name="date" type="date" defaultValue={payload.date} />
          </label>
          <label className={styles.field}>
            Local / espaço
            <input name="venuePT" defaultValue={payload.venuePT} maxLength={250} />
          </label>
          <label className={styles.field}>
            Local / espaço (Inglês)
            <input name="venueEN" defaultValue={payload.venueEN} maxLength={250} />
          </label>
          <label className={styles.field}>
            Fonte / entidade
            <input name="sourceName" defaultValue={payload.sourceName} maxLength={200} />
          </label>
          <label className={`${styles.field} ${styles.fieldWide}`}>
            URL da fonte (HTTPS)
            <input name="sourceUrl" type="url" defaultValue={payload.sourceUrl} maxLength={2000} />
          </label>
        </div>
        {error && (
          <p className={styles.notice} role="alert">
            {error === "publicacao"
              ? "Preencha os campos obrigatórios desta publicação antes de a publicar."
              : "Verifique os campos e tente guardar novamente."}
          </p>
        )}
        {entry && (
          <p className={styles.pageIntro}>
            Última actualização: {new Intl.DateTimeFormat("pt-PT", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Africa/Luanda",
            }).format(new Date(entry.updatedAt))}
          </p>
        )}
        <div className={styles.actions}>
          <button className={styles.secondaryButton} name="intent" value="draft" type="submit">
            Guardar rascunho
          </button>
          <button className={styles.primaryButton} name="intent" value="publish" type="submit">
            Publicar
          </button>
          <button className={styles.secondaryButton} name="intent" value="state" type="submit">
            Guardar estado
          </button>
          <Link className={styles.textLink} href={kind === "news" || kind === "event" ? "/backoffice/noticias-agenda" : "/backoffice/conteudos"}>
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
