"use client";

import { ArrowRight, MapPin } from "lucide-react";
import { businessDirectoryItems, businessDirectorySectors } from "@/data/business-directory";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function BusinessesSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-section home-businesses" id="empresas">
      <Container>
        <SectionHeading
          eyebrow={pt ? "VisitLundaSul Business · Directório empresarial" : "VisitLundaSul Business · Business directory"}
          title={pt ? "Empresas e entidades da Lunda Sul." : "Businesses and organisations in Lunda Sul."}
          description={pt
            ? "Conheça empresas e entidades da província e explore as respectivas actividades."
            : "Discover businesses and organisations in the province and explore their activities."}
          href="/empresas"
          action={pt ? "Explorar Directório Empresarial" : "Explore the business directory"}
        />
        <div className="home-business-grid portfolio-grid">
          {businessDirectoryItems.map((business) => {
            const sector = businessDirectorySectors.find((item) => item.id === business.sectorId);
            return (
            <article key={business.id} className="home-business-card portfolio-card portfolio-card-no-image">
              <div className="home-business-copy">
                <h3 className="t-h3 portfolio-card-title">{business.name[language]}</h3>
                <div className="home-business-meta">
                  <span className="home-location"><MapPin size={14} aria-hidden="true" />{business.municipality}</span>
                  {sector && <span className="home-business-category">{sector.title[language]}</span>}
                </div>
                <p className="home-business-description t-body portfolio-card-description">{business.description[language]}</p>
                <div className="home-business-actions portfolio-card-actions">
                  <InvestDeskRequestDialog
                    className="home-business-proposal"
                    subject="business"
                    initialNature="partnership"
                    institution={business.name[language]}
                    municipality={business.municipality}
                  >
                    {pt ? "Solicitar Proposta" : "Request a Proposal"} <ArrowRight size={15} aria-hidden="true" />
                  </InvestDeskRequestDialog>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
