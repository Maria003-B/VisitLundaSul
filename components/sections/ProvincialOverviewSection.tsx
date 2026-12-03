"use client";

import { Building2, Ruler, Users } from "lucide-react";
import { provincialOverview, provincialStatistics } from "@/data/provincia";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";

const statisticIcons = {
  municipalities: Building2,
  area: Ruler,
  population: Users,
} as const;

export function ProvincialOverviewSection() {
  const { language } = useLanguage();
  const pt = language === "PT";
  return (
    <section className="home-section home-province-overview" id="provincia">
      <Container>
        <div className="home-section-heading">
          <div>
            <p className="home-eyebrow">{pt ? "Conheça a província" : "About the province"}</p>
            <h2>{pt ? "Lunda Sul em contexto" : "Lunda Sul at a glance"}</h2>
            <p className="home-province-intro">{provincialOverview.introduction[language]}</p>
          </div>
        </div>
        <div className="home-province-statistics">
          {provincialStatistics.map((statistic) => {
            const Icon = statisticIcons[statistic.id];
            return (
              <article className="home-province-statistic" key={statistic.id}>
                <Icon size={20} aria-hidden="true" />
                <strong>{statistic.value}</strong>
                <span>{statistic.label[language]}</span>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
