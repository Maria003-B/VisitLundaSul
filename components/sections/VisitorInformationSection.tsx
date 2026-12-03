"use client";

import { CloudRain, Languages, Utensils } from "lucide-react";
import { visitorInformation } from "@/data/info-util";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const informationIcons = {
  climate: CloudRain,
  language: Languages,
  costs: Utensils,
} as const;

export function VisitorInformationSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-section home-visitor-information" id="informacao-util">
      <Container>
        <SectionHeading
          eyebrow={pt ? "Antes de viajar" : "Before you travel"}
          title={pt ? "Informação útil para o visitante" : "Useful information for visitors"}
          description={pt
            ? "Conheça aspectos da identidade cultural da província."
            : "Discover aspects of the province's cultural identity."}
        />
        <div className="home-visitor-grid">
          {visitorInformation.map((item) => {
            const Icon = informationIcons[item.icon];
            return (
              <article className="home-visitor-card" key={item.id}>
                <Icon size={22} aria-hidden="true" />
                <h3>{item.title[language]}</h3>
                {item.sections.map((section) => (
                  <div className="home-visitor-subsection" key={section.title.PT}>
                    <h4>{section.title[language]}</h4>
                    <p>{section.description[language]}</p>
                  </div>
                ))}
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
