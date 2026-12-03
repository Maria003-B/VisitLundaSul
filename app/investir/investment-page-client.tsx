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
import { officialMunicipalityNames } from "@/data/official-municipalities";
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
    opportunities: "Áreas para propostas",
    opportunitiesIntro:
      "Descrições sectoriais para orientar a apresentação de propostas ao Invest Desk.",
    opportunityCount: "áreas sectoriais",
    municipality: "municípios",
    allSectors: "Todos os sectores",
    details: "Ver detalhe da área",
    areaLabel: "Área sectorial",
    noOpportunities: "Não existem áreas sectoriais publicadas para este sector.",
    detailTitle: "Detalhe da área",
    closeDetails: "Fechar detalhe",
    desk: "Invest Desk",
    formTitle: "Fale com o Invest Desk",
    formIntro:
      "Submeta uma manifestação de interesse ou peça uma reunião através do atendimento institucional VisitLundaSul.",
    meeting: "Marcar uma Reunião",
    interest: "Manifestar Interesse",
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
    opportunities: "Areas open to proposals",
    opportunitiesIntro:
      "Sector descriptions to guide the submission of proposals to the Invest Desk.",
    opportunityCount: "sector areas",
    municipality: "municipalities",
    allSectors: "All sectors",
    details: "View area details",
    areaLabel: "Sector area",
    noOpportunities: "There are no sector areas published for this sector.",
    detailTitle: "Area details",
    closeDetails: "Close details",
    desk: "Invest Desk",
    formTitle: "Contact the Invest Desk",
    formIntro:
      "Submit an expression of interest or request a meeting through VisitLundaSul institutional support.",
    meeting: "Schedule a Meeting",
    interest: "Express Interest",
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

  useEffect(() => {
    const syncListingFromUrl = () => {
      const requestedId = new URLSearchParams(window.location.search).get("ficha");
      setSelectedListingId(
        allListings.some((listing) => listing.id === requestedId)
          ? requestedId
          : null,
      );
    };

    syncListingFromUrl();
    window.addEventListener("popstate", syncListingFromUrl);
    return () => window.removeEventListener("popstate", syncListingFromUrl);
  }, [allListings]);

  const visibleListings = useMemo(
    () =>
      allListings.filter(
        (listing) => activeSector === "all" || listing.sectorId === activeSector,
      ),
    [activeSector, allListings],
  );
  const selectedListing = allListings.find(
    (listing) => listing.id === selectedListingId,
  );

  const openListing = (
    event: React.MouseEvent<HTMLAnchorElement>,
    listingId: string,
  ) => {
    event.preventDefault();
    window.history.pushState(null, "", `/investir?ficha=${encodeURIComponent(listingId)}`);
    setSelectedListingId(listingId);
    document.getElementById("ficha-detalhe")?.scrollIntoView();
  };

  const closeListing = () => {
    window.history.pushState(null, "", "/investir");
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
            <div className="invest-redesign-stats" aria-label={text.opportunities}>
              <div><strong>{investmentPageSectors.length}</strong><span>{text.sectors}</span></div>
              <div><strong>{allListings.length}</strong><span>{text.opportunityCount}</span></div>
              <div><strong>{officialMunicipalityNames.names.length}</strong><span>{text.municipality}</span></div>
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
            <div className="invest-redesign-sector-grid portfolio-grid">
              {investmentPageSectors.map((sector) => {
                const Icon = sectorIcons[sector.id];
                return (
                  <article className="invest-redesign-sector-card portfolio-card" key={sector.id}>
                    <div className="invest-redesign-sector-image">
                      {sector.image ? (
                        <Image src={sector.image} alt="" fill priority={sector.number === "01"} sizes="(max-width: 700px) 100vw, 33vw" className="object-contain" quality={90} />
                      ) : (
                        <span className="invest-redesign-sector-placeholder"><Icon size={42} aria-hidden="true" /></span>
                      )}
                    </div>
                    <div className="invest-redesign-sector-copy">
                      <span className="invest-redesign-icon"><Icon size={20} aria-hidden="true" /></span>
                      <span className="invest-redesign-sector-number">{sector.number}</span>
                      <h3 className="portfolio-card-title">{sector.title[language]}</h3>
                      <p className="portfolio-card-description">{sector.summary[language]}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="invest-redesign-section invest-redesign-listings" id="oportunidades">
          <div className="invest-redesign-container">
            <SectionHeader
              eyebrow={language === "PT" ? "Propostas" : "Proposals"}
              title={text.opportunities}
              description={text.opportunitiesIntro}
            />
            <div className="invest-redesign-filter-row" role="group" aria-label={text.sectors}>
              <button type="button" aria-pressed={activeSector === "all"} onClick={() => setActiveSector("all")}>{text.allSectors}</button>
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
            {visibleListings.length ? (
              <div className="invest-redesign-listing-grid portfolio-grid">
                {visibleListings.map((listing) => {
                  const sector = investmentPageSectors.find((item) => item.id === listing.sectorId);
                  const ListingIcon = sectorIcons[listing.sectorId];
                  return (
                    <article className="invest-redesign-listing-card portfolio-card portfolio-card-no-image" key={listing.id}>
                      <div className="invest-redesign-listing-top">
                        <span className="invest-redesign-listing-icon" aria-hidden="true">
                          <ListingIcon size={17} />
                        </span>
                        <span>{text.areaLabel}</span>
                      </div>
                      <p className="invest-redesign-listing-sector">{sector?.title[language]}</p>
                      <h3 className="portfolio-card-title">{listing.title[language]}</h3>
                      <p className="portfolio-card-description">{listing.summary[language]}</p>
                      <div className="invest-redesign-listing-actions portfolio-card-actions">
                        <a href={`/investir?ficha=${encodeURIComponent(listing.id)}`} onClick={(event) => openListing(event, listing.id)}>
                          {text.details}<ArrowRight size={15} aria-hidden="true" />
                        </a>
                        <InvestDeskRequestDialog
                          className="invest-redesign-listing-request"
                          initialSector={getRequestSector(listing.sectorId)}
                        >
                          {text.contact}
                        </InvestDeskRequestDialog>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="invest-redesign-empty">{text.noOpportunities}</p>
            )}
          </div>
        </section>

        {selectedListing && (
          <section className="invest-redesign-detail-section" id="ficha-detalhe" aria-labelledby="investment-detail-title">
            <div className="invest-redesign-container">
              <article className="invest-redesign-detail">
                <div>
                  <p className="invest-redesign-eyebrow">
                    {text.detailTitle} · {investmentPageSectors.find((sector) => sector.id === selectedListing.sectorId)?.title[language]}
                  </p>
                  <h2 id="investment-detail-title">{selectedListing.title[language]}</h2>
                  <p>{selectedListing.summary[language]}</p>
                </div>
                <button type="button" className="invest-redesign-button invest-redesign-button-outline" onClick={closeListing}>{text.closeDetails}</button>
              </article>
            </div>
          </section>
        )}

        <section className="invest-redesign-form-section" id="invest-desk">
          <div className="invest-redesign-container invest-redesign-form-grid">
            <div>
              <SectionHeader
                eyebrow={text.desk}
                title={text.formTitle}
                description={text.formIntro}
              />
            </div>
            <div className="invest-redesign-form-entry-actions">
              <InvestDeskRequestDialog
                className="invest-redesign-button invest-redesign-button-gold"
                initialNature="interest"
              >
                {text.interest}<ArrowRight size={15} aria-hidden="true" />
              </InvestDeskRequestDialog>
              <InvestDeskRequestDialog
                className="invest-redesign-button invest-redesign-button-outline"
                initialNature="meeting"
              >
                {text.meeting}
              </InvestDeskRequestDialog>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
