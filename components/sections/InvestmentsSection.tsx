"use client";

import Link from "next/link";
import { ArrowRight, Pickaxe, Sprout, TreePine } from "lucide-react";
import { homepageInvestments } from "@/data/home-investments";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";

const sectorIcons = {
  tourism: TreePine,
  agroindustry: Sprout,
  mining: Pickaxe,
};

export function InvestmentsSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-section home-investments" id="investir">
      <Container>
        <div className="home-section-heading">
          <div>
            <p className="home-eyebrow">{pt ? "VisitLundaSul Invest · Descubra. Visite. Invista." : "VisitLundaSul Invest · Discover. Visit. Invest."}</p>
            <h2 className="t-h2">{pt ? "Invista na Lunda Sul. Descubra oportunidades para criar valor." : "Invest in Lunda Sul. Discover opportunities to create value."}</h2>
          </div>
          <Link className="home-text-link" href="/investir">
            {pt ? "Conhecer os sectores" : "Explore the sectors"} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="home-investment-grid portfolio-grid">
          {homepageInvestments.map((investment) => {
            const Icon = sectorIcons[investment.sectorId];

            return (
              <article key={investment.id} className="home-investment-card portfolio-card portfolio-card-no-image">
                <span className="home-investment-sector-badge">
                  <Icon size={16} aria-hidden="true" />
                  {investment.sector[language]}
                </span>
                <h3 className="t-h3 portfolio-card-title">{investment.title[language]}</h3>
                <p className="home-investment-description t-body portfolio-card-description">{investment.description[language]}</p>
                <div className="home-investment-actions portfolio-card-actions">
                  <InvestDeskRequestDialog
                    className="home-investment-interest"
                    initialSector={investment.sectorId}
                    initialNature="interest"
                  >
                    {pt ? "Manifestar Interesse" : "Express Interest"}
                  </InvestDeskRequestDialog>
                  <InvestDeskRequestDialog
                    className="home-investment-meeting"
                    initialSector={investment.sectorId}
                    initialNature="meeting"
                  >
                    {pt ? "Marcar uma Reunião" : "Schedule a Meeting"}
                  </InvestDeskRequestDialog>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
