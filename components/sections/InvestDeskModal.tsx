"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Search,
  X,
} from "lucide-react";
import { useLanguage } from "@/app/components/language-provider";
import {
  isInvestDeskReference,
  investDeskNatures,
  investDeskSectors,
  investDeskStatuses,
  type InvestDeskNature,
  type InvestDeskRequestInput,
  type InvestDeskRequestSummary,
  type InvestDeskSector,
  type InvestDeskStatus,
} from "@/app/lib/invest-desk";
import {
  isValidEmail,
  isValidPhone,
} from "@/app/lib/submissions";
import { SupportWhatsAppLink } from "@/components/ui/SupportWhatsAppLink";
import { officialMunicipalityNames } from "@/data/official-municipalities";
import type { InvestmentSector } from "@/app/lib/submissions";

type ActiveTab = "submit" | "track";
type RequestSubject = "investment" | "business";
type FormValues = Omit<InvestDeskRequestInput, "consent" | "sector"> & {
  sector: InvestDeskSector | "";
  consent: boolean;
};
type FieldName = keyof FormValues;
type FieldErrors = Partial<Record<FieldName, string>>;
type Feedback = { kind: "error"; message: string };

type ModalOptions = {
  initialNature?: InvestDeskNature;
  initialSector?: InvestmentSector;
  subject?: RequestSubject;
  institution?: string;
  municipality?: string;
  initialDescription?: string;
  initialTab?: ActiveTab;
  initialReference?: string;
};

type OpenModal = (
  options: ModalOptions,
  trigger: HTMLButtonElement,
  onOpen?: () => void,
) => void;

const InvestDeskModalContext = createContext<OpenModal | null>(null);

const natureLabels: Record<InvestDeskNature, { PT: string; EN: string }> = {
  tourism_general: {
    PT: "Informações Turísticas / Geral",
    EN: "Tourism / General Information",
  },
  visit_plan: { PT: "Planeamento de Visita", EN: "Plan a Visit" },
  interest: { PT: "Manifestar Interesse", EN: "Express Interest" },
  meeting: { PT: "Marcar Reunião", EN: "Schedule a Meeting" },
  information: { PT: "Pedido de Informação", EN: "Request for Information" },
  partnership: { PT: "Proposta de Parceria", EN: "Partnership Proposal" },
  business_registration: { PT: "Registo de Empresa", EN: "Company Registration" },
};

const sectorLabels: Record<InvestDeskSector, { PT: string; EN: string }> = {
  tourism: { PT: "Turismo e Hotelaria", EN: "Tourism and Hospitality" },
  agroindustry: { PT: "Agro-indústria", EN: "Agro-industry" },
  mining: { PT: "Mineração", EN: "Mining" },
  other: { PT: "Outro", EN: "Other" },
};

const statusLabels: Record<InvestDeskStatus, { PT: string; EN: string }> = {
  Recebido: { PT: "Recebido", EN: "Received" },
  "Em análise": { PT: "Em análise", EN: "Under review" },
  Qualificado: { PT: "Qualificado", EN: "Qualified" },
  "Encaminhado (AIPEX / Tutela)": {
    PT: "Encaminhado (AIPEX / Tutela)",
    EN: "Referred (AIPEX / authority)",
  },
  "Em acompanhamento": { PT: "Em acompanhamento", EN: "In progress" },
  Encerrado: { PT: "Encerrado", EN: "Closed" },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNature(value: unknown): value is InvestDeskNature {
  return typeof value === "string" && investDeskNatures.some((item) => item === value);
}

function isStatus(value: unknown): value is InvestDeskRequestSummary["status"] {
  return typeof value === "string" && investDeskStatuses.some((item) => item === value);
}

function getInitialValues(options: ModalOptions): FormValues {
  const nature = options.initialNature ?? (options.subject === "business" ? "partnership" : "tourism_general");
  const isBusinessRegistration = nature === "business_registration";
  const municipality = officialMunicipalityNames.names.find(
    (name) => name.toLocaleLowerCase() === options.municipality?.trim().toLocaleLowerCase(),
  );

  return {
    nature,
    sector: options.initialSector ?? (isBusinessRegistration ? "" : "tourism"),
    fullName: "",
    institution: options.institution ?? "",
    email: "",
    phone: "",
    municipality: municipality ?? (isBusinessRegistration ? "" : "Saurimo"),
    country: "Angola",
    amount: "",
    description: options.initialDescription ?? "",
    consent: false,
  };
}

function getSubmissionErrorMessage(language: "PT" | "EN") {
  return language === "PT"
    ? "Não foi possível enviar o pedido. Tente novamente mais tarde ou contacte o VisitLundaSul pelo WhatsApp."
    : "We couldn't send your request. Please try again later or contact VisitLundaSul on WhatsApp.";
}

function getTrackingErrorMessage(code: string | undefined, language: "PT" | "EN") {
  if (code === "INVALID_REFERENCE") {
    return language === "PT"
      ? "Introduza uma referência no formato VLS-INV-AAAA-NNNN."
      : "Enter a reference in the VLS-INV-YYYY-NNNN format.";
  }
  return language === "PT"
    ? "Não foi possível consultar o pedido neste momento. Tente novamente mais tarde."
    : "The request could not be checked right now. Please try again later.";
}

function readRequestSummary(value: unknown): InvestDeskRequestSummary | null {
  if (
    !isRecord(value) ||
    typeof value.reference !== "string" ||
    !isInvestDeskReference(value.reference) ||
    typeof value.submittedAt !== "string" ||
    Number.isNaN(Date.parse(value.submittedAt)) ||
    !isNature(value.nature) ||
    !isStatus(value.status)
  ) {
    return null;
  }

  return {
    reference: value.reference,
    submittedAt: value.submittedAt,
    nature: value.nature,
    status: value.status,
  };
}

export function InvestDeskModalProvider({ children }: { children: ReactNode }) {
  const [modalOptions, setModalOptions] = useState<ModalOptions | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const openModal = useCallback<OpenModal>((options, trigger, onOpen) => {
    onOpen?.();
    triggerRef.current = trigger;
    setModalOptions(options);
  }, []);

  const closeModal = useCallback(() => setModalOptions(null), []);

  useEffect(() => {
    if (modalOptions || !triggerRef.current) return;
    const trigger = triggerRef.current;
    triggerRef.current = null;
    const frame = window.requestAnimationFrame(() => {
      if (trigger.isConnected) trigger.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [modalOptions]);

  return (
    <InvestDeskModalContext.Provider value={openModal}>
      {children}
      {modalOptions && (
        <InvestDeskModal
          key={`${modalOptions.initialTab ?? "submit"}-${modalOptions.initialNature ?? ""}-${modalOptions.municipality ?? ""}`}
          options={modalOptions}
          onClose={closeModal}
        />
      )}
    </InvestDeskModalContext.Provider>
  );
}

export function InvestDeskRequestDialog({
  children,
  className,
  initialNature,
  initialSector,
  subject = "investment",
  institution,
  municipality,
  initialDescription,
  initialTab = "submit",
  initialReference = "",
  onOpen,
}: {
  children: ReactNode;
  className: string;
  initialNature?: InvestDeskNature;
  initialSector?: InvestmentSector;
  subject?: RequestSubject;
  institution?: string;
  municipality?: string;
  initialDescription?: string;
  initialTab?: ActiveTab;
  initialReference?: string;
  onOpen?: () => void;
}) {
  const openModal = useContext(InvestDeskModalContext);
  if (!openModal) {
    throw new Error("InvestDeskRequestDialog must be used inside InvestDeskModalProvider.");
  }

  return (
    <button
      type="button"
      className={className}
      onClick={(event) => openModal(
        {
          initialNature,
          initialSector,
          subject,
          institution,
          municipality,
          initialDescription,
          initialTab,
          initialReference,
        },
        event.currentTarget,
        onOpen,
      )}
    >
      {children}
    </button>
  );
}

function InvestDeskModal({
  options,
  onClose,
}: {
  options: ModalOptions;
  onClose: () => void;
}) {
  const { language } = useLanguage();
  const pt = language === "PT";
  const dialogId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const trackingInputRef = useRef<HTMLInputElement>(null);
  const pendingRef = useRef(false);
  const submitFeedbackRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>(options.initialTab ?? "submit");
  const [values, setValues] = useState<FormValues>(() => getInitialValues(options));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<Feedback | null>(null);
  const [createdRequest, setCreatedRequest] = useState<InvestDeskRequestSummary | null>(null);
  const [trackingReference, setTrackingReference] = useState(options.initialReference ?? "");
  const [trackedRequest, setTrackedRequest] = useState<InvestDeskRequestSummary | null>(null);
  const [trackingFound, setTrackingFound] = useState<boolean | null>(null);
  const [trackingFeedback, setTrackingFeedback] = useState<Feedback | null>(null);
  const [trackingPending, setTrackingPending] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => {
      if (activeTab === "track") trackingInputRef.current?.focus();
      else if (createdRequest) closeButtonRef.current?.focus();
      else firstNameRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const controls = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]",
        ) ?? [],
      ).filter((control) => control.getClientRects().length > 0);
      if (controls.length === 0) return;

      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeTab, createdRequest, onClose]);

  useEffect(() => {
    const input = activeTab === "track" ? trackingInputRef.current : firstNameRef.current;
    input?.focus();
  }, [activeTab]);

  useEffect(() => {
    if (!submitFeedback) return;
    submitFeedbackRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "nearest",
    });
  }, [submitFeedback]);

  const setField = (field: FieldName, value: string | boolean) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitFeedback(null);
  };

  const validate = () => {
    const nextErrors: FieldErrors = {};
    if (!values.fullName.trim()) {
      nextErrors.fullName = pt ? "Indique o seu nome completo." : "Enter your full name.";
    }
    if (!isValidEmail(values.email.trim())) {
      nextErrors.email = pt ? "Indique um e-mail válido." : "Enter a valid email address.";
    }
    if (!isValidPhone(values.phone.trim())) {
      nextErrors.phone = pt ? "Indique um telefone válido." : "Enter a valid phone number.";
    }
    if (!investDeskSectors.some((sector) => sector === values.sector)) {
      nextErrors.sector = pt ? "Seleccione um sector." : "Select a sector.";
    }
    if (!officialMunicipalityNames.names.some((name) => name === values.municipality)) {
      nextErrors.municipality = pt ? "Seleccione um município." : "Select a municipality.";
    }
    if (values.description.trim().length < 10) {
      nextErrors.description = pt
        ? "A descrição deve ter pelo menos 10 caracteres."
        : "The description must have at least 10 characters.";
    }
    if (!values.consent) {
      nextErrors.consent = pt
        ? "Autorize o tratamento dos dados para enviar o pedido."
        : "Consent to data processing to submit the request.";
    }
    setErrors(nextErrors);
    return nextErrors;
  };

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pendingRef.current) return;
    setSubmitFeedback(null);
    const validationErrors = validate();
    const firstInvalid = Object.keys(validationErrors)[0] as FieldName | undefined;
    if (firstInvalid) {
      document.getElementById(`${dialogId}-${firstInvalid}`)?.focus();
      return;
    }

    const sector = investDeskSectors.find((candidate) => candidate === values.sector);
    const municipality = officialMunicipalityNames.names.find(
      (candidate) => candidate === values.municipality,
    );
    if (!sector || !municipality) {
      const field = !sector ? "sector" : "municipality";
      const message = field === "sector"
        ? (pt ? "Seleccione um sector." : "Select a sector.")
        : (pt ? "Seleccione um município." : "Select a municipality.");
      setErrors((current) => ({ ...current, [field]: message }));
      document.getElementById(`${dialogId}-${field}`)?.focus();
      return;
    }

    pendingRef.current = true;
    setPending(true);
    try {
      const response = await fetch("/api/atendimento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, sector, municipality, consent: true, website: "" }),
      });
      let result: unknown;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      const summary =
        isRecord(result) && result.ok === true && isRecord(result.request)
          ? readRequestSummary(result.request)
          : null;
      if (!response.ok || !summary) {
        setSubmitFeedback({
          kind: "error",
          message: getSubmissionErrorMessage(language),
        });
        return;
      }

      setCreatedRequest(summary);
      setValues({
        ...getInitialValues(options),
        fullName: "",
        institution: "",
        email: "",
        phone: "",
        amount: "",
        description: "",
        consent: false,
      });
      setErrors({});
    } catch {
      setSubmitFeedback({
        kind: "error",
        message: getSubmissionErrorMessage(language),
      });
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  const consultReference = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTrackingFeedback(null);
    setTrackedRequest(null);
    setTrackingFound(null);

    const reference = trackingReference.trim().toUpperCase();
    if (!isInvestDeskReference(reference)) {
      setTrackingFeedback({
        kind: "error",
        message: getTrackingErrorMessage("INVALID_REFERENCE", language),
      });
      return;
    }

    setTrackingPending(true);
    try {
      const query = new URLSearchParams({ reference });
      const response = await fetch(`/api/atendimento?${query.toString()}`, {
        cache: "no-store",
      });
      let result: unknown;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (
        response.status === 404 &&
        isRecord(result) &&
        result.ok === true &&
        result.found === false
      ) {
        setTrackingFound(false);
        return;
      }

      const summary =
        isRecord(result) && result.ok === true && result.found === true
          ? readRequestSummary(result.request)
          : null;
      if (!response.ok || !summary) {
        const code = isRecord(result) && typeof result.code === "string" ? result.code : undefined;
        setTrackingFeedback({
          kind: "error",
          message: getTrackingErrorMessage(code, language),
        });
        return;
      }

      setTrackingFound(true);
      setTrackedRequest(summary);
      setTrackingReference(summary.reference);
    } catch {
      setTrackingFeedback({
        kind: "error",
        message: pt
          ? "Não foi possível consultar o pedido. Tente novamente mais tarde."
          : "The request could not be checked. Please try again later.",
      });
    } finally {
      setTrackingPending(false);
    }
  };

  const copyReference = async () => {
    if (!createdRequest) return;
    try {
      await navigator.clipboard.writeText(createdRequest.reference);
      setCopyMessage(pt ? "Referência copiada." : "Reference copied.");
    } catch {
      setCopyMessage(
        pt
          ? "Não foi possível copiar. Seleccione a referência e copie-a manualmente."
          : "Could not copy. Select the reference and copy it manually.",
      );
    }
  };

  const openTrackingForCreatedRequest = () => {
    if (!createdRequest) return;
    setTrackingReference(createdRequest.reference);
    setTrackingFeedback(null);
    setTrackingFound(null);
    setTrackedRequest(null);
    setActiveTab("track");
  };

  const selectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === "track") {
      setTrackingFeedback(null);
      setTrackingFound(null);
      setTrackedRequest(null);
    }
  };

  const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(pt ? "pt-AO" : "en", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  const renderFieldError = (field: FieldName) =>
    errors[field] ? (
      <small id={`${dialogId}-${field}-error`} className="invest-request-field-error" role="alert">
        {errors[field]}
      </small>
    ) : null;

  return (
    <div
      className="invest-request-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="invest-request-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${dialogId}-title`}
        tabIndex={-1}
      >
        <header className="invest-request-header">
          <div>
            <p>Invest Desk &amp; Canal Institucional VisitLundaSul</p>
            <h2 id={`${dialogId}-title`}>
              {pt
                ? "Atendimento a Investidores, Parceiros e Visitantes"
                : "Investor, Partner and Visitor Support"}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="invest-request-close"
            aria-label={pt ? "Fechar atendimento" : "Close support"}
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="invest-request-tabs" role="tablist" aria-label={pt ? "Tipo de atendimento" : "Support type"}>
          <button
            type="button"
            id={`${dialogId}-submit-tab`}
            role="tab"
            aria-selected={activeTab === "submit"}
            aria-controls={`${dialogId}-submit-panel`}
            tabIndex={activeTab === "submit" ? 0 : -1}
            className={activeTab === "submit" ? "is-active" : ""}
            onClick={() => selectTab("submit")}
          >
            {pt ? "Submeter Pedido / Interesse" : "Submit a Request / Interest"}
          </button>
          <button
            type="button"
            id={`${dialogId}-track-tab`}
            role="tab"
            aria-selected={activeTab === "track"}
            aria-controls={`${dialogId}-track-panel`}
            tabIndex={activeTab === "track" ? 0 : -1}
            className={activeTab === "track" ? "is-active" : ""}
            onClick={() => selectTab("track")}
          >
            {pt ? "Acompanhar Pedido por Referência" : "Track a Request by Reference"}
          </button>
        </div>

        <div className="invest-request-scroll-area">
          {activeTab === "submit" ? (
            <div
              id={`${dialogId}-submit-panel`}
              role="tabpanel"
              aria-labelledby={`${dialogId}-submit-tab`}
              className="invest-request-panel"
            >
              {createdRequest ? (
                <div className="invest-request-confirmation" role="status" aria-live="polite">
                  <span className="invest-request-success-icon"><Check size={21} aria-hidden="true" /></span>
                  <h3>{pt ? "Pedido recebido" : "Request received"}</h3>
                  <p>{pt
                    ? "O seu pedido foi guardado e está com o estado Recebido."
                    : "Your request was saved with the status Received."}
                  </p>
                  <span className="invest-request-reference-label">{pt ? "Referência" : "Reference"}</span>
                  <strong className="invest-request-reference">{createdRequest.reference}</strong>
                  <p>{pt
                    ? "Guarde esta referência para acompanhar o seu pedido."
                    : "Keep this reference to track your request."}
                  </p>
                  <div className="invest-request-confirmation-actions">
                    <button type="button" className="invest-request-cancel" onClick={copyReference}>
                      <Copy size={15} aria-hidden="true" />
                      {pt ? "Copiar referência" : "Copy reference"}
                    </button>
                    <button type="button" className="invest-request-submit" onClick={openTrackingForCreatedRequest}>
                      {pt ? "Acompanhar este pedido" : "Track this request"}
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                  {copyMessage && <small className="invest-request-copy-status" role="status">{copyMessage}</small>}
                </div>
              ) : (
                <form className="invest-request-form" noValidate onSubmit={submitRequest}>
                  <div className="invest-request-grid">
                    <label className="invest-request-field span-3" htmlFor={`${dialogId}-nature`}>
                      <span>{pt ? "Natureza do Pedido" : "Request Type"}</span>
                      <select
                        id={`${dialogId}-nature`}
                        name="nature"
                        value={values.nature}
                        onChange={(event) => setField("nature", event.target.value)}
                      >
                        {investDeskNatures.map((nature) => (
                          <option value={nature} key={nature}>{natureLabels[nature][language]}</option>
                        ))}
                      </select>
                    </label>
                    <label className="invest-request-field span-3" htmlFor={`${dialogId}-sector`}>
                      <span>{pt ? "Sector Económico *" : "Economic Sector *"}</span>
                      <select
                        id={`${dialogId}-sector`}
                        name="sector"
                        value={values.sector}
                        aria-required="true"
                        aria-invalid={Boolean(errors.sector)}
                        aria-describedby={errors.sector ? `${dialogId}-sector-error` : undefined}
                        onChange={(event) => setField("sector", event.target.value)}
                      >
                        <option value="">{pt ? "Seleccione um sector" : "Select a sector"}</option>
                        {investDeskSectors.map((sector) => (
                          <option value={sector} key={sector}>{sectorLabels[sector][language]}</option>
                        ))}
                      </select>
                      {renderFieldError("sector")}
                    </label>

                    <label className="invest-request-field span-3" htmlFor={`${dialogId}-fullName`}>
                      <span>{pt ? "Nome Completo *" : "Full Name *"}</span>
                      <input
                        ref={firstNameRef}
                        id={`${dialogId}-fullName`}
                        name="fullName"
                        autoComplete="name"
                        maxLength={120}
                        placeholder="Ex: Ana Paula Muondo"
                        value={values.fullName}
                        aria-required="true"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? `${dialogId}-fullName-error` : undefined}
                        onChange={(event) => setField("fullName", event.target.value)}
                      />
                      {renderFieldError("fullName")}
                    </label>
                    <label className="invest-request-field span-3" htmlFor={`${dialogId}-institution`}>
                      <span>{pt ? "Empresa / Instituição" : "Company / Institution"}</span>
                      <input
                        id={`${dialogId}-institution`}
                        name="institution"
                        autoComplete="organization"
                        maxLength={120}
                        placeholder="Ex: Horizonte Agro Lda."
                        value={values.institution}
                        onChange={(event) => setField("institution", event.target.value)}
                      />
                    </label>

                    <label className="invest-request-field span-2" htmlFor={`${dialogId}-email`}>
                      <span>{pt ? "E-mail *" : "Email *"}</span>
                      <input
                        id={`${dialogId}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        placeholder="nome@empresa.ao"
                        value={values.email}
                        aria-required="true"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? `${dialogId}-email-error` : undefined}
                        onChange={(event) => setField("email", event.target.value)}
                      />
                      {renderFieldError("email")}
                    </label>
                    <label className="invest-request-field span-2" htmlFor={`${dialogId}-phone`}>
                      <span>{pt ? "Telefone / WhatsApp *" : "Phone / WhatsApp *"}</span>
                      <input
                        id={`${dialogId}-phone`}
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={32}
                        placeholder="+244 923 000 000"
                        value={values.phone}
                        aria-required="true"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? `${dialogId}-phone-error` : undefined}
                        onChange={(event) => setField("phone", event.target.value)}
                      />
                      {renderFieldError("phone")}
                    </label>
                    <label className="invest-request-field span-2" htmlFor={`${dialogId}-municipality`}>
                      <span>{pt ? "Município Alvo *" : "Target Municipality *"}</span>
                      <select
                        id={`${dialogId}-municipality`}
                        name="municipality"
                        value={values.municipality}
                        aria-required="true"
                        aria-invalid={Boolean(errors.municipality)}
                        aria-describedby={errors.municipality ? `${dialogId}-municipality-error` : undefined}
                        onChange={(event) => setField("municipality", event.target.value)}
                      >
                        <option value="">{pt ? "Seleccione um município" : "Select a municipality"}</option>
                        {officialMunicipalityNames.names.map((name) => (
                          <option value={name} key={name}>{name}</option>
                        ))}
                      </select>
                      {renderFieldError("municipality")}
                    </label>

                    <label className="invest-request-field span-3" htmlFor={`${dialogId}-country`}>
                      <span>{pt ? "País de Origem" : "Country of Origin"}</span>
                      <input
                        id={`${dialogId}-country`}
                        name="country"
                        autoComplete="country-name"
                        maxLength={100}
                        value={values.country}
                        onChange={(event) => setField("country", event.target.value)}
                      />
                    </label>
                    <label className="invest-request-field span-3" htmlFor={`${dialogId}-amount`}>
                      <span>{pt ? "Montante Indicativo (Opcional)" : "Indicative Amount (Optional)"}</span>
                      <input
                        id={`${dialogId}-amount`}
                        name="amount"
                        maxLength={120}
                        placeholder="Ex: USD 500.000 – 2.000.000"
                        value={values.amount}
                        onChange={(event) => setField("amount", event.target.value)}
                      />
                    </label>

                    <label className="invest-request-field span-6" htmlFor={`${dialogId}-description`}>
                      <span>{pt ? "Descrição do Pedido / Projecto *" : "Request / Project Description *"}</span>
                      <textarea
                        id={`${dialogId}-description`}
                        name="description"
                        rows={4}
                        minLength={10}
                        maxLength={4500}
                        placeholder={
                          values.nature === "business_registration"
                            ? (pt
                              ? "Descreva a entidade e as actividades que pretende apresentar na montra."
                              : "Describe the organisation and activities you would like to present in the directory.")
                            : (pt
                              ? "Descreva os seus objectivos, a parceria pretendida ou as datas previstas para reunião."
                              : "Describe your goals, proposed partnership or preferred meeting dates.")
                        }
                        value={values.description}
                        aria-required="true"
                        aria-invalid={Boolean(errors.description)}
                        aria-describedby={errors.description ? `${dialogId}-description-error` : undefined}
                        onChange={(event) => setField("description", event.target.value)}
                      />
                      {renderFieldError("description")}
                    </label>
                  </div>

                  <label className="invest-request-honeypot" aria-hidden="true">
                    <span>Website</span>
                    <input name="website" tabIndex={-1} autoComplete="off" value="" readOnly />
                  </label>

                  <label className="invest-request-consent" htmlFor={`${dialogId}-consent`}>
                    <input
                      id={`${dialogId}-consent`}
                      name="consent"
                      type="checkbox"
                      checked={values.consent}
                      aria-required="true"
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? `${dialogId}-consent-error` : undefined}
                      onChange={(event) => setField("consent", event.target.checked)}
                    />
                    <span>
                      {pt
                        ? <>Autorizo a utilização dos dados submetidos para tratar e responder a este pedido. Consulte a <a href="/#privacidade" target="_blank" rel="noopener noreferrer">Política de Privacidade</a>.</>
                        : <>I authorise the use of the submitted data to handle and respond to this request. See the <a href="/#privacidade" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</>}
                    </span>
                  </label>
                  {renderFieldError("consent")}

                  {submitFeedback && (
                    <div
                      ref={submitFeedbackRef}
                      className="invest-request-submit-error"
                      role="alert"
                      aria-live="assertive"
                    >
                      <p className="invest-request-error">{submitFeedback.message}</p>
                      <SupportWhatsAppLink className="invest-request-whatsapp" />
                    </div>
                  )}
                  <div className="invest-request-actions">
                    <button type="button" className="invest-request-cancel" onClick={onClose}>
                      {pt ? "Cancelar" : "Cancel"}
                    </button>
                    <button type="submit" className="invest-request-submit" disabled={pending}>
                      {pending ? (pt ? "A enviar..." : "Sending...") : (pt ? "Enviar e Gerar Referência" : "Send and Generate Reference")}
                      {!pending && <ArrowRight size={16} aria-hidden="true" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="invest-request-track-link"
                    onClick={() => selectTab("track")}
                  >
                    {pt ? "Já tem uma referência? Acompanhar pedido" : "Already have a reference? Track your request"}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div
              id={`${dialogId}-track-panel`}
              role="tabpanel"
              aria-labelledby={`${dialogId}-track-tab`}
              className="invest-request-panel invest-request-track-panel"
            >
              <p>
                {pt
                  ? "Introduza o número de referência atribuído ao seu pedido (exemplo de formato: VLS-INV-2026-0001) para verificar o estado actual de acompanhamento."
                  : "Enter the reference number assigned to your request (example format: VLS-INV-2026-0001) to check its current status."}
              </p>
              <form className="invest-request-track-form" onSubmit={consultReference} noValidate>
                <label className="invest-request-visually-hidden" htmlFor={`${dialogId}-reference`}>
                  {pt ? "Número de referência" : "Reference number"}
                </label>
                <input
                  ref={trackingInputRef}
                  id={`${dialogId}-reference`}
                  name="reference"
                  autoComplete="off"
                  maxLength={22}
                  placeholder="VLS-INV-2026-0001"
                  value={trackingReference}
                  aria-required="true"
                  aria-describedby={trackingFeedback ? `${dialogId}-tracking-error` : undefined}
                  onChange={(event) => {
                    setTrackingReference(event.target.value.toUpperCase());
                    setTrackingFeedback(null);
                    setTrackingFound(null);
                    setTrackedRequest(null);
                  }}
                />
                <button type="submit" className="invest-request-submit" disabled={trackingPending}>
                  <Search size={16} aria-hidden="true" />
                  {trackingPending ? (pt ? "A consultar..." : "Checking...") : (pt ? "Consultar" : "Check")}
                </button>
              </form>
              {trackingFeedback && (
                <p id={`${dialogId}-tracking-error`} className="invest-request-error" role="alert">
                  {trackingFeedback.message}
                </p>
              )}
              {trackingFound === false && (
                <p className="invest-request-not-found" role="status">
                  {pt
                    ? "Não encontrámos nenhum pedido com esta referência. Verifique o formato (ex.: VLS-INV-2026-0001)."
                    : "We could not find a request with this reference. Check the format (e.g. VLS-INV-2026-0001)."}
                </p>
              )}
              {trackedRequest && (
                <section className="invest-request-tracking-result" aria-live="polite">
                  <h3>{pt ? "Acompanhamento do pedido" : "Request tracking"}</h3>
                  <dl>
                    <div><dt>{pt ? "Referência" : "Reference"}</dt><dd className="invest-request-reference">{trackedRequest.reference}</dd></div>
                    <div><dt>{pt ? "Data" : "Date"}</dt><dd>{formatDate(trackedRequest.submittedAt)}</dd></div>
                    <div><dt>{pt ? "Natureza do pedido" : "Request type"}</dt><dd>{natureLabels[trackedRequest.nature][language]}</dd></div>
                    <div><dt>{pt ? "Estado actual" : "Current status"}</dt><dd>{statusLabels[trackedRequest.status][language]}</dd></div>
                  </dl>
                  <ol className="invest-request-progress" aria-label={pt ? "Progresso do pedido" : "Request progress"}>
                    {investDeskStatuses.map((status, index) => {
                      const activeIndex = investDeskStatuses.indexOf(trackedRequest.status);
                      return (
                        <li
                          key={status}
                          className={index <= activeIndex ? "is-complete" : ""}
                          aria-current={index === activeIndex ? "step" : undefined}
                        >
                          <span aria-hidden="true" />
                          <small>{statusLabels[status][language]}</small>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
