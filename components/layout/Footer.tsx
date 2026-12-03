"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";

export function Footer() {
  const { language } = useLanguage();
  const pt = language === "PT";
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setCurrentYear(new Date().getFullYear());
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <footer className="home-footer">
      <Container className="home-footer-main">
        <div className="home-footer-brand">
          <Link className="home-brand" href="/">
            <span>VisitLundaSul</span>
          </Link>
          <p>
            {pt
              ? "Descubra natureza, cultura e oportunidades no coração da província da Lunda Sul."
              : "Discover nature, culture and opportunities in the heart of Lunda Sul Province."}
          </p>
        </div>
        <nav className="home-footer-column" aria-label={pt ? "Destinos" : "Destinations"}>
          <h2>{pt ? "Destinos" : "Destinations"}</h2>
          <Link href="/explorar">{pt ? "Explorar a província" : "Explore the province"}</Link>
          <Link href="/galeria">{pt ? "Cultura & Património" : "Culture & Heritage"}</Link>
          <Link href="/#mapa">{pt ? "Mapa interactivo" : "Interactive map"}</Link>
        </nav>
        <nav className="home-footer-column" aria-label={pt ? "Investimento" : "Investment"}>
          <h2>{pt ? "Investimento" : "Investment"}</h2>
          <Link href="/investir">Invest Desk</Link>
          <Link href="/empresas">{pt ? "Empresas locais" : "Local businesses"}</Link>
          <Link href="/noticias">{pt ? "Notícias & Agenda" : "News & Events"}</Link>
        </nav>
        <nav className="home-footer-column" aria-label={pt ? "Contactos" : "Contact"}>
          <h2>{pt ? "Contactos" : "Contact"}</h2>
          <Link href="/#contato">{pt ? "Fale connosco" : "Get in touch"}</Link>
          <Link href="/#privacidade">{pt ? "Privacidade" : "Privacy"}</Link>
        </nav>
      </Container>
      <Container className="home-footer-bottom">
        <span>
          {pt
            ? `© ${currentYear ? `${currentYear} ` : ""}VisitLundaSul. Conteúdo institucional da Província da Lunda Sul.`
            : `© ${currentYear ? `${currentYear} ` : ""}VisitLundaSul. Official portal of Lunda Sul Province.`}
        </span>
        <span>{pt ? "Turismo · Cultura · Património · Investimento" : "Tourism · Culture · Heritage · Investment"}</span>
      </Container>
    </footer>
  );
}
