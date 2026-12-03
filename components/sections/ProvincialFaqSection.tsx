"use client";

import { provincialFaq } from "@/data/faq";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SourceNote } from "@/components/sections/SourceNote";

export function ProvincialFaqSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-section home-faq" id="perguntas-frequentes">
      <Container>
        <SectionHeading
          eyebrow={pt ? "Respostas com fontes" : "Answers with sources"}
          title={pt ? "Perguntas frequentes" : "Frequently asked questions"}
          description={pt
            ? "Informação sobre o território, a cultura e as formas de conhecer a província."
            : "Information about the territory, culture and ways to discover the province."}
        />
        <div className="home-faq-list">
          {provincialFaq.map((item) => (
            <details className="home-faq-item" key={item.id}>
              <summary>{item.question[language]}</summary>
              <div className="home-faq-answer">
                <p>{item.answer[language]}</p>
                <SourceNote source={item.fonte} date={item.dataConsulta} language={language} />
              </div>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
