"use client";

import { X } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useLanguage } from "@/app/components/language-provider";
import { businessRegistrationSchema } from "@/app/lib/business-registration";
import { businessDirectorySectors } from "@/data/business-directory";
import { officialMunicipalityNames } from "@/data/official-municipalities";

type FormValues = {
  companyName: string;
  sector: string;
  municipality: string;
  description: string;
  productsAndServices: string;
  phone: string;
  email: string;
  website: string;
  territorialSeal: boolean;
};

type FieldName = keyof FormValues;
type FieldErrors = Partial<Record<FieldName, string>>;
type Feedback = { kind: "success" | "error"; message: string };
const fieldNames = [
  "companyName",
  "sector",
  "municipality",
  "description",
  "productsAndServices",
  "phone",
  "email",
  "website",
  "territorialSeal",
] as const satisfies readonly FieldName[];

function isFieldName(value: unknown): value is FieldName {
  return typeof value === "string" && fieldNames.some((field) => field === value);
}

const initialValues: FormValues = {
  companyName: "",
  sector: "",
  municipality: "",
  description: "",
  productsAndServices: "",
  phone: "",
  email: "",
  website: "",
  territorialSeal: false,
};

const copy = {
  PT: {
    title: "Pedido de Adesão ao Directório Empresarial VisitLundaSul",
    description:
      'Os perfis submetidos entram no estado "Em revisão" no Backoffice Administrativo antes da publicação oficial.',
    companyName: "Nome da Empresa / Cooperativa",
    sector: "Sector",
    selectSector: "Seleccione o sector",
    municipality: "Município",
    selectMunicipality: "Seleccione o município",
    institutionalDescription: "Descrição Institucional",
    productsAndServices: "Principais Produtos e Serviços",
    phone: "Telefone / WhatsApp",
    email: "E-mail Comercial",
    website: "Website / Rede Social",
    seal: 'Candidatar ao selo territorial "Produzido na Lunda Sul"',
    privacy: "Os dados são utilizados para analisar o pedido.",
    submit: "Submeter para Validação",
    submitting: "A enviar…",
    close: "Fechar formulário",
    required: "Campo obrigatório.",
    invalidPhone: "Indique um número de telefone válido.",
    invalidEmail: "Indique um e-mail válido.",
    invalidWebsite: "Indique um endereço HTTPS válido.",
    invalidSelection: "Seleccione uma opção válida.",
    invalidForm: "Verifique os campos assinalados e tente novamente.",
    submitError:
      "Não foi possível registar o pedido. O formulário não foi enviado; tente novamente mais tarde.",
    storageUnavailable:
      "A recepção de pedidos está temporariamente indisponível. O pedido não foi registado.",
    rateLimited: "Foram efectuadas demasiadas tentativas. Aguarde e tente novamente.",
    success:
      "Pedido recebido e colocado Em revisão no Backoffice. A publicação depende de aprovação administrativa.",
    placeholderPhone: "+244 923 000 000",
    placeholderEmail: "geral@empresa.ao",
    placeholderWebsite: "https://...",
  },
  EN: {
    title: "Application to Join the VisitLundaSul Business Directory",
    description:
      'Submitted profiles enter the "Under review" status in the Administrative Backoffice before official publication.',
    companyName: "Company / Cooperative Name",
    sector: "Sector",
    selectSector: "Select a sector",
    municipality: "Municipality",
    selectMunicipality: "Select a municipality",
    institutionalDescription: "Institutional Description",
    productsAndServices: "Main Products and Services",
    phone: "Phone / WhatsApp",
    email: "Business Email",
    website: "Website / Social Media",
    seal: 'Apply for the "Produced in Lunda Sul" territorial seal',
    privacy: "Your data is used to review this application.",
    submit: "Submit for Review",
    submitting: "Submitting…",
    close: "Close form",
    required: "This field is required.",
    invalidPhone: "Enter a valid phone number.",
    invalidEmail: "Enter a valid email address.",
    invalidWebsite: "Enter a valid HTTPS address.",
    invalidSelection: "Select a valid option.",
    invalidForm: "Check the highlighted fields and try again.",
    submitError:
      "The application could not be recorded. It was not submitted; try again later.",
    storageUnavailable:
      "Submission is temporarily unavailable. The application was not recorded.",
    rateLimited: "Too many attempts. Please wait and try again.",
    success:
      "Application received and set to Under review in the Backoffice. Publication requires administrative approval.",
    placeholderPhone: "+244 923 000 000",
    placeholderEmail: "general@company.ao",
    placeholderWebsite: "https://...",
  },
} as const;

export function BusinessRegistrationDialog({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const text = copy[language];
  const dialogId = useId().replaceAll(":", "");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, setPending] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const openDialog = () => {
    setFeedback(null);
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  };

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  const handleDialogClose = () => {
    if (accepted) {
      setAccepted(false);
      setValues(initialValues);
    }
    setFeedback(null);
    setFieldErrors({});
    triggerRef.current?.focus();
  };

  const updateField = <K extends FieldName>(field: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setFeedback(null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || accepted) return;
    setFeedback(null);

    const parsed = businessRegistrationSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (!isFieldName(field) || field in nextErrors) continue;

        if (field === "phone") nextErrors.phone = text.invalidPhone;
        else if (field === "email") nextErrors.email = text.invalidEmail;
        else if (field === "website") nextErrors.website = text.invalidWebsite;
        else if (field === "sector") nextErrors.sector = text.invalidSelection;
        else if (field === "municipality") {
          nextErrors.municipality = text.invalidSelection;
        } else {
          nextErrors[field] = text.required;
        }
      }

      setFieldErrors(nextErrors);
      setFeedback({ kind: "error", message: text.invalidForm });
      const firstInvalid = fieldNames.find((field) => nextErrors[field]);
      if (firstInvalid) {
        const fieldIds: Record<FieldName, string> = {
          companyName: "companyName",
          sector: "sector",
          municipality: "municipality",
          description: "descriptionField",
          productsAndServices: "productsAndServices",
          phone: "phone",
          email: "email",
          website: "website",
          territorialSeal: "territorialSeal",
        };
        document.getElementById(`${dialogId}-${fieldIds[firstInvalid]}`)?.focus();
      }
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/empresas/adesao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (
        response.status === 201 &&
        typeof result === "object" &&
        result !== null &&
        "ok" in result &&
        result.ok === true &&
        "status" in result &&
        result.status === "Em revisão"
      ) {
        setAccepted(true);
        setFeedback({ kind: "success", message: text.success });
        return;
      }

      const code =
        typeof result === "object" &&
        result !== null &&
        "code" in result &&
        typeof result.code === "string"
          ? result.code
          : "";
      setFeedback({
        kind: "error",
        message:
          code === "STORAGE_NOT_CONFIGURED" || code === "STORAGE_UNAVAILABLE"
            ? text.storageUnavailable
            : code === "RATE_LIMITED"
              ? text.rateLimited
              : text.submitError,
      });
    } catch {
      setFeedback({ kind: "error", message: text.submitError });
    } finally {
      setPending(false);
    }
  };

  const fieldError = (field: FieldName) => fieldErrors[field];

  return (
    <>
      <button
        ref={triggerRef}
        className={className}
        type="button"
        onClick={openDialog}
      >
        {children}
      </button>
      <dialog
        aria-labelledby={`${dialogId}-title`}
        aria-describedby={`${dialogId}-description`}
        className="business-registration-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
        onClose={handleDialogClose}
        ref={dialogRef}
      >
        <button
          aria-label={text.close}
          className="business-registration-close"
          type="button"
          onClick={closeDialog}
        >
          <X size={20} aria-hidden="true" />
        </button>
        <header className="business-registration-header">
          <h2 id={`${dialogId}-title`}>{text.title}</h2>
          <p id={`${dialogId}-description`}>{text.description}</p>
        </header>
        <form
          aria-busy={pending}
          className="business-registration-form"
          noValidate
          onSubmit={submit}
        >
          <label className="business-registration-field business-registration-name">
            <span>{text.companyName} <span aria-hidden="true">*</span></span>
            <input
              autoComplete="organization"
              disabled={pending || accepted}
              id={`${dialogId}-companyName`}
              maxLength={180}
              name="companyName"
              required
              value={values.companyName}
              aria-invalid={Boolean(fieldError("companyName"))}
              aria-describedby={fieldError("companyName") ? `${dialogId}-companyName-error` : undefined}
              onChange={(event) => updateField("companyName", event.target.value)}
            />
            {fieldError("companyName") && (
              <span className="business-registration-field-error" id={`${dialogId}-companyName-error`}>
                {fieldError("companyName")}
              </span>
            )}
          </label>

          <label className="business-registration-field business-registration-sector">
            <span>{text.sector}</span>
            <select
              disabled={pending || accepted}
              id={`${dialogId}-sector`}
              name="sector"
              value={values.sector}
              aria-invalid={Boolean(fieldError("sector"))}
              aria-describedby={fieldError("sector") ? `${dialogId}-sector-error` : undefined}
              onChange={(event) => updateField("sector", event.target.value)}
            >
              <option value="">{text.selectSector}</option>
              {businessDirectorySectors.map((sector) => (
                <option key={sector.id} value={sector.id}>
                  {sector.title[language]}
                </option>
              ))}
            </select>
            {fieldError("sector") && (
              <span className="business-registration-field-error" id={`${dialogId}-sector-error`}>
                {fieldError("sector")}
              </span>
            )}
          </label>

          <label className="business-registration-field business-registration-municipality">
            <span>{text.municipality}</span>
            <select
              disabled={pending || accepted}
              id={`${dialogId}-municipality`}
              name="municipality"
              value={values.municipality}
              aria-invalid={Boolean(fieldError("municipality"))}
              aria-describedby={fieldError("municipality") ? `${dialogId}-municipality-error` : undefined}
              onChange={(event) => updateField("municipality", event.target.value)}
            >
              <option value="">{text.selectMunicipality}</option>
              {officialMunicipalityNames.names.map((municipality) => (
                <option key={municipality} value={municipality}>
                  {municipality}
                </option>
              ))}
            </select>
            {fieldError("municipality") && (
              <span className="business-registration-field-error" id={`${dialogId}-municipality-error`}>
                {fieldError("municipality")}
              </span>
            )}
          </label>

          <label className="business-registration-field business-registration-description">
            <span>{text.institutionalDescription} <span aria-hidden="true">*</span></span>
            <textarea
              disabled={pending || accepted}
              id={`${dialogId}-descriptionField`}
              maxLength={5000}
              name="description"
              required
              value={values.description}
              aria-invalid={Boolean(fieldError("description"))}
              aria-describedby={fieldError("description") ? `${dialogId}-descriptionField-error` : undefined}
              onChange={(event) => updateField("description", event.target.value)}
            />
            {fieldError("description") && (
              <span className="business-registration-field-error" id={`${dialogId}-descriptionField-error`}>
                {fieldError("description")}
              </span>
            )}
          </label>

          <label className="business-registration-field business-registration-products">
            <span>{text.productsAndServices} <span aria-hidden="true">*</span></span>
            <textarea
              disabled={pending || accepted}
              id={`${dialogId}-productsAndServices`}
              maxLength={5000}
              name="productsAndServices"
              required
              value={values.productsAndServices}
              aria-invalid={Boolean(fieldError("productsAndServices"))}
              aria-describedby={fieldError("productsAndServices") ? `${dialogId}-productsAndServices-error` : undefined}
              onChange={(event) => updateField("productsAndServices", event.target.value)}
            />
            {fieldError("productsAndServices") && (
              <span className="business-registration-field-error" id={`${dialogId}-productsAndServices-error`}>
                {fieldError("productsAndServices")}
              </span>
            )}
          </label>

          <label className="business-registration-field business-registration-contact">
            <span>{text.phone} <span aria-hidden="true">*</span></span>
            <input
              autoComplete="tel"
              disabled={pending || accepted}
              id={`${dialogId}-phone`}
              inputMode="tel"
              maxLength={32}
              name="phone"
              placeholder={text.placeholderPhone}
              required
              type="tel"
              value={values.phone}
              aria-invalid={Boolean(fieldError("phone"))}
              aria-describedby={fieldError("phone") ? `${dialogId}-phone-error` : undefined}
              onChange={(event) => updateField("phone", event.target.value)}
            />
            {fieldError("phone") && (
              <span className="business-registration-field-error" id={`${dialogId}-phone-error`}>
                {fieldError("phone")}
              </span>
            )}
          </label>

          <label className="business-registration-field business-registration-contact">
            <span>{text.email} <span aria-hidden="true">*</span></span>
            <input
              autoComplete="email"
              disabled={pending || accepted}
              id={`${dialogId}-email`}
              maxLength={254}
              name="email"
              placeholder={text.placeholderEmail}
              required
              type="email"
              value={values.email}
              aria-invalid={Boolean(fieldError("email"))}
              aria-describedby={fieldError("email") ? `${dialogId}-email-error` : undefined}
              onChange={(event) => updateField("email", event.target.value)}
            />
            {fieldError("email") && (
              <span className="business-registration-field-error" id={`${dialogId}-email-error`}>
                {fieldError("email")}
              </span>
            )}
          </label>

          <label className="business-registration-field business-registration-website">
            <span>{text.website}</span>
            <input
              autoComplete="url"
              disabled={pending || accepted}
              id={`${dialogId}-website`}
              maxLength={2000}
              name="website"
              placeholder={text.placeholderWebsite}
              type="url"
              value={values.website}
              aria-invalid={Boolean(fieldError("website"))}
              aria-describedby={fieldError("website") ? `${dialogId}-website-error` : undefined}
              onChange={(event) => updateField("website", event.target.value)}
            />
            {fieldError("website") && (
              <span className="business-registration-field-error" id={`${dialogId}-website-error`}>
                {fieldError("website")}
              </span>
            )}
          </label>

          {feedback && (
            <p
              className={`business-registration-feedback is-${feedback.kind}`}
              role={feedback.kind === "error" ? "alert" : "status"}
            >
              {feedback.message}
            </p>
          )}

          <label className="business-registration-seal">
            <input
              checked={values.territorialSeal}
              disabled={pending || accepted}
              id={`${dialogId}-territorialSeal`}
              name="territorialSeal"
              type="checkbox"
              onChange={(event) => updateField("territorialSeal", event.target.checked)}
            />
            <span>{text.seal}</span>
          </label>

          <div className="business-registration-actions">
            <button disabled={pending || accepted} type="submit">
              {pending ? text.submitting : text.submit}
            </button>
          </div>
          <p className="business-registration-privacy">
            {text.privacy}{" "}
            <a href="/#privacidade" rel="noopener noreferrer" target="_blank">
              {language === "PT" ? "Política de Privacidade" : "Privacy Policy"}
            </a>
          </p>
        </form>
      </dialog>
    </>
  );
}
