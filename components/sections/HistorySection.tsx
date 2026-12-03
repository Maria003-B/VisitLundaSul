"use client";

import { BookOpenCheck } from "lucide-react";
import { useLanguage } from "@/app/components/language-provider";
import { provincialHistory } from "@/data/provincial-history";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HistorySection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-section home-history" id="historia">
      <Container>
        <SectionHeading
          eyebrow={pt ? "Memória, território e identidade" : "Memory, territory and identity"}
          title={pt ? "História da Província" : "History of the Province"}
          description={provincialHistory.introduction[language]}
        />
        <div className="home-history-grid">
          {provincialHistory.themes.map((theme) => (
            <article className="home-visitor-card home-history-card" key={theme.id}>
              <div className="home-history-card-heading">
                <BookOpenCheck size={24} aria-hidden="true" />
                <h3>{theme.title[language]}</h3>
              </div>
              <p>{theme.description[language]}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
