"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, BriefcaseBusiness, Mail, MapPinned } from "lucide-react";
import { isValidEmail } from "@/app/lib/submissions";
import { isSubmissionResponse } from "@/app/lib/submission-response";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";
import { SupportWhatsAppLink } from "@/components/ui/SupportWhatsAppLink";

type Feedback = { kind: "success" | "error"; message: string };

const interestOptions = [
  { value: "tourism-culture", PT: "Turismo & Cultura", EN: "Tourism & Culture" },
  { value: "investment", PT: "Investimento", EN: "Investment" },
  { value: "events-agenda", PT: "Eventos & Agenda", EN: "Events & Calendar" },
  { value: "news", PT: "Notícias", EN: "News" },
] as const;

export function ContactNewsletterSection() {
  const { language } = useLanguage();
  const pt = language === "PT";
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const newsletterSchema = z.object({
    email: z.string().trim().refine(isValidEmail, pt ? "Indique um e-mail válido." : "Enter a valid email address."),
    name: z.string().trim().max(120, pt ? "Use até 120 caracteres." : "Use up to 120 characters."),
    interests: z.array(z.enum(["tourism-culture", "investment", "events-agenda", "news"])).max(4),
    language: z.enum(["PT", "EN"]),
    frequency: z.enum(["monthly", "fortnightly"]),
    consent: z.boolean().refine(Boolean, pt ? "Autorize o envio de actualizações por e-mail." : "Consent to receive email updates."),
    website: z.string().max(0),
  });

  const newsletterForm = useForm<z.infer<typeof newsletterSchema>>({
    resolver: zodResolver(newsletterSchema),
    shouldFocusError: true,
    defaultValues: {
      email: "",
      name: "",
      interests: [],
      language,
      frequency: "monthly",
      consent: false,
      website: "",
    },
  });
  const setNewsletterValue = newsletterForm.setValue;

  useEffect(() => {
    setNewsletterValue("language", language);
  }, [language, setNewsletterValue]);

  const submitNewsletter = newsletterForm.handleSubmit(async (values) => {
    setFeedback(null);
    try {
      const response = await fetch("/api/boletim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "newsletter", ...values }),
      });
      let result: unknown;
      try {
        result = await response.json();
      } catch {
        result = null;
      }
      if (!response.ok || !isSubmissionResponse(result) || !result.ok) {
        const code = isSubmissionResponse(result) ? result.code : undefined;
        if (code === "RECEIVER_NOT_CONFIGURED" || code === "RECEIVER_MISCONFIGURED") {
          throw new Error("RECEIVER_NOT_CONFIGURED");
        }
        if (code === "RATE_LIMITED") throw new Error(code);
        throw new Error("SUBMISSION_FAILED");
      }
      setFeedback({
        kind: "success",
        message: result.alreadySubscribed
          ? (pt ? "Este e-mail já está subscrito." : "This email is already subscribed.")
          : (pt ? "Subscrição registada com sucesso." : "Subscription registered successfully."),
      });
      if (!result.alreadySubscribed) {
        newsletterForm.reset({
          email: "",
          name: "",
          interests: [],
          language,
          frequency: "monthly",
          consent: false,
          website: "",
        });
      }
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setFeedback({
        kind: "error",
        message: code === "RECEIVER_NOT_CONFIGURED"
          ? (pt ? "O serviço institucional de subscrição está por configurar. O pedido não foi registado." : "The institutional subscription service is not configured. Your request was not registered.")
          : code === "RATE_LIMITED"
            ? (pt ? "Foram recebidos demasiados pedidos deste endereço. Aguarde antes de tentar novamente." : "Too many requests were received from this address. Please wait before trying again.")
            : (pt ? "Não foi possível registar a subscrição. Tente novamente mais tarde." : "The subscription could not be registered. Please try again later."),
      });
    }
  }, () => {
    setFeedback({
      kind: "error",
      message: pt ? "Corrija os campos assinalados." : "Correct the fields marked below.",
    });
  });

  const errors = newsletterForm.formState.errors;

  return (
    <section className="home-contact home-contact-clean" id="contato">
      <Container>
        <div className="home-contact-heading">
          <div>
            <p className="home-eyebrow">{pt ? "Continue a descobrir" : "Keep exploring"}</p>
            <h2 className="t-h2">{pt ? "Descubra. Visite. Invista." : "Discover. Visit. Invest."}</h2>
            <p className="t-sub">
              {pt
                ? "Explore a província, conheça os sectores de investimento e acompanhe as novidades do portal."
                : "Explore the province, learn about investment sectors and follow updates from the portal."}
            </p>
          </div>
        </div>
        <div className="home-contact-grid home-contact-grid-clean">
          <div className="home-contact-paths">
            <article className="home-contact-path">
              <MapPinned size={22} aria-hidden="true" />
              <h3>{pt ? "Planeie a sua visita" : "Plan your visit"}</h3>
              <p>{pt ? "Explore destinos, municípios e orientações para a visita." : "Explore destinations, municipalities and visitor guidance."}</p>
              <Link href="/explorar">
                {pt ? "Explorar a Lunda Sul" : "Explore Lunda Sul"} <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <InvestDeskRequestDialog
                className="home-contact-request"
                initialNature="tourism_general"
              >
                {pt ? "Falar com a Equipa de Apoio ao Visitante" : "Talk to Visitor Support"}
                <ArrowRight size={15} aria-hidden="true" />
              </InvestDeskRequestDialog>
              <SupportWhatsAppLink className="home-contact-whatsapp" />
            </article>
            <article className="home-contact-path">
              <BriefcaseBusiness size={22} aria-hidden="true" />
              <h3>Invest Desk</h3>
              <p>{pt ? "Submeta um pedido." : "Submit a request."}</p>
              <InvestDeskRequestDialog
                className="home-contact-request"
                initialNature="interest"
              >
                {pt ? "Contactar o Invest Desk" : "Contact the Invest Desk"}
                <ArrowRight size={15} aria-hidden="true" />
              </InvestDeskRequestDialog>
            </article>
          </div>

          <aside className="home-newsletter">
            <div className="home-newsletter-icon"><Mail size={21} aria-hidden="true" /></div>
            <p className="home-eyebrow">{pt ? "Boletim informativo" : "Newsletter"}</p>
            <h3 className="t-h3">{pt ? "Receba novidades da Lunda Sul" : "Get updates from Lunda Sul"}</h3>
            <p className="t-body">
              {pt
                ? "Escolha os temas sobre os quais gostaria de receber actualizações."
                : "Choose the topics you would like to receive updates about."}
            </p>
            <form onSubmit={submitNewsletter} noValidate>
              <label>
                <span>{pt ? "E-mail" : "Email"} *</span>
                <input type="email" autoComplete="email" maxLength={254} {...newsletterForm.register("email")} aria-invalid={Boolean(errors.email)} />
                {errors.email && <small role="alert">{errors.email.message}</small>}
              </label>
              <label>
                <span>{pt ? "Nome (opcional)" : "Name (optional)"}</span>
                <input autoComplete="name" maxLength={120} {...newsletterForm.register("name")} aria-invalid={Boolean(errors.name)} />
                {errors.name && <small role="alert">{errors.name.message}</small>}
              </label>
              <fieldset className="home-newsletter-interests">
                <legend>{pt ? "Interesses" : "Interests"}</legend>
                {interestOptions.map((option) => (
                  <label className="home-interest-option" key={option.value}>
                    <input type="checkbox" value={option.value} {...newsletterForm.register("interests")} />
                    <span>{option[language]}</span>
                  </label>
                ))}
                {errors.interests && <small role="alert">{errors.interests.message}</small>}
              </fieldset>
              <div className="home-newsletter-preferences">
                <label>
                  <span>{pt ? "Idioma" : "Language"}</span>
                  <select {...newsletterForm.register("language")}>
                    <option value="PT">Português</option>
                    <option value="EN">English</option>
                  </select>
                </label>
                <label>
                  <span>{pt ? "Frequência" : "Frequency"}</span>
                  <select {...newsletterForm.register("frequency")}>
                    <option value="monthly">{pt ? "Mensal" : "Monthly"}</option>
                    <option value="fortnightly">{pt ? "Quinzenal" : "Fortnightly"}</option>
                  </select>
                </label>
              </div>
              <label className="home-honeypot" aria-hidden="true">
                <span>Website</span>
                <input tabIndex={-1} autoComplete="off" {...newsletterForm.register("website")} />
              </label>
              <label className="home-consent">
                <input type="checkbox" {...newsletterForm.register("consent")} aria-invalid={Boolean(errors.consent)} />
                <span>
                  {pt
                    ? <>Aceito receber actualizações por e-mail. Consulte a <a href="#privacidade">Política de Privacidade</a>.</>
                    : <>I agree to receive email updates. Read the <a href="#privacidade">Privacy Policy</a>.</>}
                </span>
              </label>
              {errors.consent && <small className="home-form-error" role="alert">{errors.consent.message}</small>}
              <button className="home-button home-button-dark" type="submit" disabled={newsletterForm.formState.isSubmitting}>
                {newsletterForm.formState.isSubmitting ? (pt ? "A subscrever..." : "Subscribing...") : (pt ? "Subscrever" : "Subscribe")}
                {!newsletterForm.formState.isSubmitting && <ArrowRight size={16} aria-hidden="true" />}
              </button>
              {feedback && <p className={`home-form-feedback is-${feedback.kind}`} role={feedback.kind === "error" ? "alert" : "status"} aria-live="polite">{feedback.message}</p>}
            </form>
          </aside>
        </div>
        <details className="home-privacy-note" id="privacidade">
          <summary>{pt ? "Política de Privacidade e tratamento de dados" : "Privacy Policy and data processing"}</summary>
          <p>
            {pt
              ? "Os dados só são encaminhados quando o serviço institucional está configurado e confirma a recepção; o portal não os guarda localmente. Para saber quem é responsável pelo tratamento, o prazo de conservação e como exercer os seus direitos, contacte a entidade responsável antes de subscrever."
              : "Data is forwarded only when the institutional service is configured and confirms receipt; this portal does not store it locally. Before subscribing, contact the responsible organisation for information about the data controller, retention period and how to exercise your rights."}
          </p>
        </details>
      </Container>
    </section>
  );
}
