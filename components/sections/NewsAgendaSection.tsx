"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { events } from "@/data/events";
import { news } from "@/data/news";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function NewsAgendaSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-section home-news" id="noticias">
      <Container>
        <SectionHeading
          eyebrow={pt ? "Informação institucional & Agenda" : "Institutional information & Events"}
          title={pt ? "Actualidade oficial e calendário de eventos" : "Official information and events calendar"}
          description={pt
            ? "Consulte fontes oficiais e as actualizações da agenda provincial."
            : "Read official sources and updates to the provincial calendar."}
          href="/noticias"
          action={pt ? "Ver todas as notícias" : "View all news"}
        />
        <div className="home-news-layout">
          <div className="home-news-grid portfolio-grid">
            {news.map((item) => {
              const href = item.source?.url ?? `/noticias?noticia=${item.id}`;
              const external = href.startsWith("http");
              return (
                <article key={item.id} className="home-news-card portfolio-card">
                  <Link
                    className="home-news-image"
                    href={href}
                    aria-label={item.title[language]}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noreferrer" : undefined}
                  >
                    <Image src={item.image} alt="" fill sizes="(max-width: 760px) 100vw, 30vw" quality={90} />
                  </Link>
                  <div className="home-news-copy">
                    <div className="home-news-meta"><span>{item.category[language]}</span><time>{item.date[language]}</time></div>
                    <h3 className="portfolio-card-title">
                      <Link href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
                        {item.title[language]}
                      </Link>
                    </h3>
                    <p className="portfolio-card-description">{item.summary[language]}</p>
                    <Link className="home-card-link portfolio-card-actions" href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
                      {pt ? "Abrir fonte oficial" : "Open official source"} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <aside className="home-events-panel">
            <div className="home-events-heading">
              <CalendarDays size={20} aria-hidden="true" />
              <h3>{pt ? "Agenda provincial" : "Provincial calendar"}</h3>
            </div>
            {events.length ? events.map((event) => (
              <article className="home-event portfolio-card portfolio-card-no-image" key={event.id}>
                <p className="home-event-date">{event.date[language]}</p>
                <h4 className="portfolio-card-title">{event.title[language]}</h4>
                <p><MapPin size={14} aria-hidden="true" />{event.venue[language]}</p>
                {event.registrationUrl ? (
                  <a className="home-card-link" href={event.registrationUrl} target="_blank" rel="noreferrer">
                    {pt ? "Inscrever-se" : "Register"} <ArrowRight size={14} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="home-event-pending">{pt ? "Data e inscrições por anunciar" : "Date and registration to be announced"}</span>
                )}
              </article>
            )) : (
              <p className="home-event-empty">
                {pt
                  ? "Consulte esta secção para acompanhar eventos e actividades anunciados na província."
                  : "Visit this section for events and activities announced across the province."}
              </p>
            )}
            <Link className="home-text-link" href="/noticias#agenda">
              {pt ? "Consultar agenda" : "Browse the calendar"} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </Container>
    </section>
  );
}
