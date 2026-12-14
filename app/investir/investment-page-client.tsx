"use client";

import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Cpu,
  Gem,
  Hotel,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  investmentPageListings,
  investmentPageSectors,
  type InvestmentPageListing,
  type InvestmentSectorId,
} from "@/data/investment-page";
import type { InvestmentSector } from "@/app/lib/submissions";
import { SiteShell } from "@/app/components/site-shell";
import { useLanguage } from "@/app/components/language-provider";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";
import { SectionHeader } from "@/components/ui/SectionHeader";

const sectorIcons: Record<InvestmentSectorId, LucideIcon> = {
  tourism: Hotel,
  agroindustry: Wheat,
  mining: Gem,
  logistics: Building2,
  technology: Cpu,
};

function getRequestSector(sectorId: InvestmentSectorId): InvestmentSector {
  if (sectorId === "tourism" || sectorId === "agroindustry" || sectorId === "mining") {
    return sectorId;
  }
  return "other";
}

const copy = {
  PT: {
    eyebrow: "Investimento · Lunda Sul",
    title: "Investir na Lunda Sul",
    intro:
      "Descubra sectores de interesse e oportunidades de desenvolvimento na Lunda Sul. Utilize o Invest Desk para manifestar interesse ou solicitar informações.",
    explore: "Ver áreas para propostas",
    contact: "Falar com a Invest Desk",
    sectors: "Sectores de interesse",
    sectorsIntro:
      "Áreas com potencial para propostas privadas na província.",
    strategicSectorCount: "Sectores estratégicos",
    coveredMunicipalities: "Municípios abrangidos",
    institutionalSupport: "Acompanhamento institucional",
    allSectors: "Todos os sectores",
    details: "Ver detalhe da área",
    detailTitle: "Detalhe da área",
    closeDetails: "Fechar detalhe",
    processTitle: "Como funciona o processo",
    processIntro:
      "Etapas para submissão e acompanhamento de iniciativas privadas através do Invest Desk.",
    processSteps: [
      {
        number: "01",
        title: "Manifestação de Interesse",
        description:
          "Submissão do perfil do investidor e enquadramento da ideia de negócio no portal.",
      },
      {
        number: "02",
        title: "Análise e Enquadramento",
        description:
          "Avaliação técnica pela equipa provincial e identificação de incentivos ou parcerias locais.",
      },
      {
        number: "03",
        title: "Reunião Institucional",
        description:
          "Agendamento de sessão presencial ou virtual com o Invest Desk para apresentação do dossiê.",
      },
    ],
    desk: "Invest Desk",
  },
  EN: {
    eyebrow: "Investment · Lunda Sul",
    title: "Invest in Lunda Sul",
    intro:
      "Discover sectors of interest and development opportunities in Lunda Sul. Use the Invest Desk to express interest or request information.",
    explore: "View proposal areas",
    contact: "Contact the Invest Desk",
    sectors: "Sectors of interest",
    sectorsIntro:
      "Areas with potential for private proposals in the province.",
    strategicSectorCount: "Strategic sectors",
    coveredMunicipalities: "Municipalities covered",
    institutionalSupport: "Institutional support",
    allSectors: "All sectors",
    details: "View area details",
    detailTitle: "Area details",
    closeDetails: "Close details",
    processTitle: "How the process works",
    processIntro:
      "Steps for submitting and following private initiatives through the Invest Desk.",
    processSteps: [
      {
        number: "01",
        title: "Expression of Interest",
        description:
          "Submit the investor profile and outline the business idea through the portal.",
      },
      {
        number: "02",
        title: "Review and Guidance",
        description:
          "Provincial team technical review and identification of incentives or local partnerships.",
      },
      {
        number: "03",
        title: "Institutional Meeting",
        description:
          "Schedule an in-person or virtual session with the Invest Desk to present the dossier.",
      },
    ],
    desk: "Invest Desk",
  },
} as const;

export default function InvestirPageClient({
  publishedListings = [],
}: {
  publishedListings?: InvestmentPageListing[];
}) {
  const { language } = useLanguage();
  const text = copy[language];
  const allListings = useMemo(
    () => [...investmentPageListings, ...publishedListings],
    [publishedListings],
  );
  const [activeSector, setActiveSector] = useState<InvestmentSectorId | "all">("all");
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [selectedAreaId, setSelectedAreaId] = useState<InvestmentSectorId | null>(null);

  useEffect(() => {
    const syncAreaFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const requestedAreaId = params.get("area");
      const requestedArea = investmentPageSectors.find(
        (sector) => sector.id === requestedAreaId,
      );
      const requestedListingId = params.get("ficha");
      const requestedListing = allListings.find(
        (listing) => listing.id === requestedListingId,
      );

      if (requestedArea) {
        setSelectedAreaId(requestedArea.id);
        setSelectedListingId(null);
      } else if (requestedListing) {
        setSelectedAreaId(requestedListing.sectorId);
        setSelectedListingId(requestedListing.id);
      } else {
        setSelectedAreaId(null);
        setSelectedListingId(null);
      }
    };

    syncAreaFromUrl();
    window.addEventListener("popstate", syncAreaFromUrl);
    return () => window.removeEventListener("popstate", syncAreaFromUrl);
  }, [allListings]);

  const visibleSectors = useMemo(
    () =>
      investmentPageSectors.filter(
        (sector) => activeSector === "all" || sector.id === activeSector,
      ),
    [activeSector],
  );
  const selectedListing = allListings.find(
    (listing) => listing.id === selectedListingId,
  );
  const selectedArea = investmentPageSectors.find(
    (sector) => sector.id === selectedAreaId,
  );

  useEffect(() => {
    if (selectedAreaId) {
      document.getElementById("ficha-detalhe")?.scrollIntoView();
    }
  }, [selectedAreaId]);

  const openArea = (
    event: React.MouseEvent<HTMLAnchorElement>,
    sectorId: InvestmentSectorId,
  ) => {
    event.preventDefault();
    window.history.pushState(null, "", `/investir?area=${encodeURIComponent(sectorId)}`);
    setSelectedAreaId(sectorId);
    setSelectedListingId(null);
  };

  const closeAreaDetails = () => {
    window.history.pushState(null, "", "/investir");
    setSelectedAreaId(null);
    setSelectedListingId(null);
  };

  return (
    <SiteShell className="invest-page">
      <div className="invest-redesign">
        <section className="invest-redesign-hero">
          <div className="invest-redesign-container">
            <p className="invest-redesign-eyebrow">{text.eyebrow}</p>
            <div className="invest-redesign-hero-grid">
              <div>
                <h1>{text.title}</h1>
                <p>{text.intro}</p>
              </div>
              <div className="invest-redesign-hero-actions">
                <a className="invest-redesign-button invest-redesign-button-gold" href="#oportunidades">
                  {text.explore}<ArrowRight size={16} aria-hidden="true" />
                </a>
                <InvestDeskRequestDialog
                  className="invest-redesign-button invest-redesign-button-outline"
                  initialNature="interest"
                >
                  {text.contact}
                </InvestDeskRequestDialog>
              </div>
            </div>
            <div className="invest-redesign-stats" aria-label={text.sectors}>
              <div><strong>{investmentPageSectors.length}</strong><span>{text.strategicSectorCount}</span></div>
              <div><strong>4</strong><span>{text.coveredMunicipalities}</span></div>
              <div><strong>100%</strong><span>{text.institutionalSupport}</span></div>
            </div>
          </div>
        </section>

        <section className="invest-redesign-section" id="processo">
          <div className="invest-redesign-container">
            <SectionHeader
              eyebrow={text.desk}
              title={text.processTitle}
              description={text.processIntro}
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {text.processSteps.map((step) => (
                <article className="invest-redesign-sector-card portfolio-card flex flex-col" key={step.number}>
                  <div className="invest-redesign-sector-copy flex-1">
                    <span className="invest-redesign-sector-number">{step.number}</span>
                    <h3 className="portfolio-card-title">{step.title}</h3>
                    <p className="portfolio-card-description">{step.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="invest-redesign-section" id="setores">
          <div className="invest-redesign-container">
            <SectionHeader
              eyebrow={text.eyebrow}
              title={text.sectors}
              description={text.sectorsIntro}
            />
            <div
              className="invest-redesign-filter-row"
              id="oportunidades"
              role="group"
              aria-label={text.sectors}
            >
              <button
                type="button"
                aria-pressed={activeSector === "all"}
                onClick={() => setActiveSector("all")}
              >
                {text.allSectors}
              </button>
              {investmentPageSectors.map((sector) => (
                <button
                  type="button"
                  key={sector.id}
                  aria-pressed={activeSector === sector.id}
                  onClick={() => setActiveSector(activeSector === sector.id ? "all" : sector.id)}
                >
                  {sector.title[language]}
                </button>
              ))}
            </div>
            <div className="invest-redesign-sector-grid portfolio-grid">
              {visibleSectors.map((sector) => {
                const Icon = sectorIcons[sector.id];
                return (
                  <article className="invest-redesign-sector-card portfolio-card flex flex-col" key={sector.id}>
                    <div className="invest-redesign-sector-image">
                      {sector.image ? (
                        <Image src={sector.image} alt="" fill priority={sector.number === "01"} sizes="(max-width: 700px) 100vw, 33vw" className="object-contain" quality={90} />
                      ) : (
                        <span className="invest-redesign-sector-placeholder"><Icon size={42} aria-hidden="true" /></span>
                      )}
                    </div>
                    <div className="invest-redesign-sector-copy flex-1">
                      <span className="invest-redesign-icon"><Icon size={20} aria-hidden="true" /></span>
                      <span className="invest-redesign-sector-number">{sector.number}</span>
                      <h3 className="portfolio-card-title">{sector.title[language]}</h3>
                      <p className="portfolio-card-description">{sector.summary[language]}</p>
                      <div className="invest-redesign-listing-actions portfolio-card-actions mt-auto w-full">
                        <a
                          href={`/investir?area=${encodeURIComponent(sector.id)}#ficha-detalhe`}
                          onClick={(event) => openArea(event, sector.id)}
                        >
                          {text.details}<ArrowRight size={15} aria-hidden="true" />
                        </a>
                        <InvestDeskRequestDialog
                          className="invest-redesign-listing-request"
                          initialNature="interest"
                          initialSector={getRequestSector(sector.id)}
                        >
                          {text.contact}
                        </InvestDeskRequestDialog>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {selectedArea && (
          <section className="invest-redesign-detail-section" id="ficha-detalhe" aria-labelledby="investment-detail-title">
            <div className="invest-redesign-container">
              <article className="invest-redesign-detail">
                <div>
                  <p className="invest-redesign-eyebrow">
                    {text.detailTitle} · {selectedArea.title[language]}
                  </p>
                  <h2 id="investment-detail-title">
                    {selectedListing?.title[language] ?? selectedArea.title[language]}
                  </h2>
                  <p>{selectedListing?.summary[language] ?? selectedArea.summary[language]}</p>
                </div>
                <button
                  type="button"
                  className="invest-redesign-button invest-redesign-button-outline"
                  onClick={closeAreaDetails}
                >
                  {text.closeDetails}
                </button>
              </article>
            </div>
          </section>
        )}

      </div>
    </SiteShell>
  );
}
