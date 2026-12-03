"use client";

import {
  ArrowRight,
  Building2,
  BriefcaseBusiness,
  Factory,
  Hotel,
  Landmark,
  MapPin,
  MessageCircle,
  PackageCheck,
  Search,
  Truck,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import {
  businessDirectoryItems,
  businessDirectorySectors,
  type BusinessDirectoryItem,
  type BusinessSectorId,
} from "@/data/business-directory";
import { officialMunicipalityNames } from "@/data/official-municipalities";
import { SiteShell } from "@/app/components/site-shell";
import { useLanguage } from "@/app/components/language-provider";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";
import { BusinessRegistrationDialog } from "./business-registration-dialog";

type DirectoryFilters = {
  query: string;
  municipality: string;
  sector: BusinessSectorId | "";
  localOnly: boolean;
};

const sectorIcons: Record<BusinessSectorId, LucideIcon> = {
  tourism: Hotel,
  agriculture: Wheat,
  mining: Factory,
  logistics: Truck,
  culture: PackageCheck,
  support: BriefcaseBusiness,
};

const defaultFilters: DirectoryFilters = {
  query: "",
  municipality: "",
  sector: "",
  localOnly: false,
};

const copy = {
  PT: {
    eyebrow: "Empresas · Lunda Sul",
    title: "Empresas e entidades",
    intro: "Descubra empresas e entidades presentes na província, conheça os seus perfis, actividades e localização e envie pedidos através do Invest Desk.",
    profileUnit: "Perfil",
    profiles: "Perfis",
    sectorUnit: "Sector",
    sectors: "Sectores",
    municipalityUnit: "Município",
    municipalities: "Municípios",
    viewBusinesses: "Ver empresas",
    registerAction: "Solicitar Registo de Empresa",
    benefitsTitle: "Porque estar na montra",
    profileBenefitTitle: "Perfil próprio",
    profileBenefit: "Apresente a entidade, a sua descrição e localização num perfil empresarial.",
    contactBenefitTitle: "Canal de pedidos",
    contactBenefit: "Encaminhe pedidos de informação ou parceria através do Invest Desk.",
    presenceBenefitTitle: "Presença institucional",
    presenceBenefit: "Uma área dedicada à promoção empresarial, turística e de investimento da Lunda Sul.",
    sectorSectionTitle: "Sectores representados",
    allSectorsChip: "Todos os sectores",
    search: "Pesquisar nome ou actividade",
    municipality: "Município",
    allMunicipalities: "Todos os municípios",
    sector: "Sector",
    allSectors: "Todos os sectores",
    directory: "Montra empresarial",
    clear: "Limpar filtros",
    noResults: "Não encontrámos empresas com estes critérios. Experimente alterar a pesquisa ou limpar os filtros.",
    noProfiles: "Não existem perfis públicos para apresentar.",
    source: "Fonte",
    profile: "Perfil Completo",
    closeProfile: "Fechar Perfil",
    requestProposal: "Solicitar Proposta",
    productsAndServices: "Principais produtos e serviços",
    phone: "Telefone / WhatsApp",
    email: "E-mail comercial",
    website: "Website / Rede social",
  },
  EN: {
    eyebrow: "Businesses · Lunda Sul",
    title: "Businesses and organisations",
    intro: "Discover businesses and organisations in the province, explore their profiles, activities and locations, and send requests through the Invest Desk.",
    profileUnit: "Profile",
    profiles: "Profiles",
    sectorUnit: "Sector",
    sectors: "Sectors",
    municipalityUnit: "Municipality",
    municipalities: "Municipalities",
    viewBusinesses: "View businesses",
    registerAction: "Request Company Registration",
    benefitsTitle: "Why join the directory",
    profileBenefitTitle: "Your own profile",
    profileBenefit: "Present the organisation, its description and location in a business profile.",
    contactBenefitTitle: "Request channel",
    contactBenefit: "Route information or partnership requests through the Invest Desk.",
    presenceBenefitTitle: "Institutional presence",
    presenceBenefit: "A space dedicated to business, tourism and investment promotion in Lunda Sul.",
    sectorSectionTitle: "Sectors represented",
    allSectorsChip: "All sectors",
    search: "Search name or activity",
    municipality: "Municipality",
    allMunicipalities: "All municipalities",
    sector: "Sector",
    allSectors: "All sectors",
    directory: "Business directory",
    clear: "Clear filters",
    noResults: "We couldn't find businesses matching these criteria. Try changing your search or clearing the filters.",
    noProfiles: "There are no public profiles to display.",
    source: "Source",
    profile: "Full Profile",
    closeProfile: "Close Profile",
    requestProposal: "Request a Proposal",
    productsAndServices: "Main products and services",
    phone: "Phone / WhatsApp",
    email: "Business email",
    website: "Website / Social media",
  },
} as const;

function readFiltersFromUrl(availableSectors: readonly BusinessSectorId[]): DirectoryFilters {
  const params = new URLSearchParams(window.location.search);
  const requestedSector = params.get("sector") ?? "";
  const validSector = availableSectors.find((sector) => sector === requestedSector);

  return {
    query: params.get("q") ?? "",
    municipality: params.get("municipality") ?? "",
    sector: validSector ?? "",
    localOnly: params.get("local") === "1",
  };
}

function normalise(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export default function EmpresasPageClient({
  publishedBusinesses = [],
  isAdmin = false,
}: {
  publishedBusinesses?: BusinessDirectoryItem[];
  isAdmin?: boolean;
}) {
  const { language } = useLanguage();
  const text = copy[language];
  const directoryItems = useMemo(
    () => {
      const itemsById = new Map<string, BusinessDirectoryItem>();
      for (const item of [...businessDirectoryItems, ...publishedBusinesses]) {
        if (!item.isDemonstration && !itemsById.has(item.id)) {
          itemsById.set(item.id, item);
        }
      }
      return [...itemsById.values()];
    },
    [publishedBusinesses],
  );
  const representedSectors = useMemo(
    () =>
      businessDirectorySectors.flatMap((sector) => {
        const count = directoryItems.filter((item) => item.sectorId === sector.id).length;
        return count ? [{ ...sector, count }] : [];
      }),
    [directoryItems],
  );
  const availableSectorIds = useMemo(
    () => representedSectors.map((sector) => sector.id),
    [representedSectors],
  );
  const municipalityCount = new Set(
    directoryItems.map((item) => normalise(item.municipality)).filter(Boolean),
  ).size;
  const [filters, setFilters] = useState<DirectoryFilters>(defaultFilters);
  const [filtersReady, setFiltersReady] = useState(false);
  const [expandedProfileId, setExpandedProfileId] = useState<string | null>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      setFilters(readFiltersFromUrl(availableSectorIds));
      setFiltersReady(true);
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [availableSectorIds]);

  useEffect(() => {
    if (!filtersReady) return;
    const params = new URLSearchParams();
    if (filters.query) params.set("q", filters.query);
    if (filters.municipality) params.set("municipality", filters.municipality);
    if (filters.sector) params.set("sector", filters.sector);
    if (filters.localOnly) params.set("local", "1");
    const search = params.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`,
    );
  }, [filters, filtersReady]);

  const filteredItems = useMemo(() => {
    const query = normalise(filters.query);
    return directoryItems.filter((item) => {
      const sector = businessDirectorySectors.find((entry) => entry.id === item.sectorId);
      const matchesQuery =
        !query ||
        normalise([
          item.name.PT,
          item.name.EN,
          item.description.PT,
          item.description.EN,
          item.municipality,
          sector?.title.PT ?? "",
          sector?.title.EN ?? "",
          item.source?.name ?? "",
        ].join(" ")).includes(query);
      const matchesMunicipality =
        !filters.municipality || item.municipality === filters.municipality;
      const matchesSector = !filters.sector || item.sectorId === filters.sector;
      const matchesLocalProduction =
        !filters.localOnly || item.localProduction === "confirmed";
      return matchesQuery && matchesMunicipality && matchesSector && matchesLocalProduction;
    });
  }, [directoryItems, filters]);

  const hasActiveFilters = Boolean(
    normalise(filters.query) || filters.municipality || filters.sector || filters.localOnly,
  );

  const updateFilter = <K extends keyof DirectoryFilters>(
    key: K,
    value: DirectoryFilters[K],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const clearFilters = () => setFilters(defaultFilters);

  const scrollToDirectory = (event: MouseEvent<HTMLAnchorElement>) => {
    const directory = document.getElementById("diretorio");
    if (!directory) return;
    event.preventDefault();
    directory.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${window.location.search}#diretorio`,
    );
  };

  const benefits = [
    { Icon: Building2, title: text.profileBenefitTitle, description: text.profileBenefit },
    { Icon: MessageCircle, title: text.contactBenefitTitle, description: text.contactBenefit },
    { Icon: Landmark, title: text.presenceBenefitTitle, description: text.presenceBenefit },
  ];
  const metrics = [
    {
      Icon: Building2,
      value: directoryItems.length,
      label: directoryItems.length === 1 ? text.profileUnit : text.profiles,
    },
    {
      Icon: Factory,
      value: representedSectors.length,
      label: representedSectors.length === 1 ? text.sectorUnit : text.sectors,
    },
    {
      Icon: MapPin,
      value: municipalityCount,
      label: municipalityCount === 1 ? text.municipalityUnit : text.municipalities,
    },
  ];

  return (
    <SiteShell className="business-page">
      <div className="business-redesign">
        <section className="business-redesign-hero" aria-labelledby="business-page-title">
          <div className="business-redesign-container business-redesign-hero-grid">
            <div className="business-redesign-hero-content">
              <p className="business-redesign-eyebrow">{text.eyebrow}</p>
              <h1 id="business-page-title">{text.title}</h1>
              <p className="business-redesign-hero-intro">{text.intro}</p>
              <div className="business-redesign-metrics" aria-label={text.directory}>
                {metrics.map(({ Icon, value, label }) => (
                  <div className="business-redesign-metric" key={label}>
                    <Icon size={18} aria-hidden="true" />
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <div className="business-redesign-hero-actions">
                <a className="business-redesign-hero-primary" href="#diretorio" onClick={scrollToDirectory}>
                  {text.viewBusinesses}
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                {isAdmin && (
                  <BusinessRegistrationDialog
                    className="business-redesign-hero-secondary"
                  >
                    {text.registerAction}
                  </BusinessRegistrationDialog>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="business-redesign-container business-redesign-benefits" aria-labelledby="business-benefits-title">
          <h2 id="business-benefits-title">{text.benefitsTitle}</h2>
          <div className="business-redesign-benefit-grid">
            {benefits.map(({ Icon, title, description }) => (
              <article className="business-redesign-benefit" key={title}>
                <Icon size={22} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="business-redesign-sectors" aria-labelledby="business-sectors-title">
          <div className="business-redesign-container">
            <h2 id="business-sectors-title">{text.sectorSectionTitle}</h2>
            <div className="business-redesign-sector-chips" role="group" aria-label={text.sectorSectionTitle}>
              <button
                type="button"
                className={!filters.sector ? "is-active" : ""}
                aria-pressed={!filters.sector}
                onClick={() => updateFilter("sector", "")}
              >
                {text.allSectorsChip}
              </button>
              {representedSectors.map((sector) => (
                <button
                  type="button"
                  className={filters.sector === sector.id ? "is-active" : ""}
                  aria-pressed={filters.sector === sector.id}
                  key={sector.id}
                  onClick={() => updateFilter("sector", sector.id)}
                >
                  {sector.title[language]}
                  <span>{sector.count}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="business-redesign-container business-redesign-directory" id="diretorio">
          <div className="business-redesign-section-heading">
            <div>
              <h2>{text.directory}</h2>
            </div>
            {hasActiveFilters && filteredItems.length > 0 && (
              <span className="business-redesign-result-count" role="status" aria-live="polite">
                {filteredItems.length} {filteredItems.length === 1 ? text.profileUnit.toLowerCase() : text.profiles.toLowerCase()}
              </span>
            )}
          </div>

          <div className="business-redesign-filters">
            <label className="business-redesign-search">
              <Search size={18} aria-hidden="true" />
              <span className="business-redesign-visually-hidden">{text.search}</span>
              <input
                type="search"
                value={filters.query}
                onChange={(event) => updateFilter("query", event.target.value)}
                placeholder={text.search}
              />
            </label>
            <label>
              <span className="business-redesign-visually-hidden">{text.municipality}</span>
              <select aria-label={text.municipality} value={filters.municipality} onChange={(event) => updateFilter("municipality", event.target.value)}>
                <option value="">{text.allMunicipalities}</option>
                {officialMunicipalityNames.names.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>
            <label>
              <span className="business-redesign-visually-hidden">{text.sector}</span>
              <select aria-label={text.sector} value={filters.sector} onChange={(event) => updateFilter("sector", event.target.value as BusinessSectorId | "")}>
                <option value="">{text.allSectors}</option>
                {representedSectors.map((sector) => <option key={sector.id} value={sector.id}>{sector.title[language]}</option>)}
              </select>
            </label>
            {filteredItems.length > 0 && (
              <button type="button" className="business-redesign-clear" onClick={clearFilters}>
                {text.clear}
              </button>
            )}
          </div>

          {filteredItems.length ? (
            <div className="business-redesign-grid portfolio-grid">
              {filteredItems.map((item) => {
                const Icon = sectorIcons[item.sectorId];
                const sector = businessDirectorySectors.find((entry) => entry.id === item.sectorId);
                const profileExpanded = expandedProfileId === item.id;
                return (
                  <article className="business-redesign-card portfolio-card portfolio-card-no-image" key={item.id}>
                    <div className="business-redesign-card-top">
                      <div className="business-redesign-card-icon"><Icon size={22} aria-hidden="true" /></div>
                      <div className="business-redesign-card-meta">
                        {sector && <span className="business-redesign-sector">{sector.title[language]}</span>}
                        {item.municipality && (
                          <span className="business-redesign-municipality">
                            <MapPin size={14} aria-hidden="true" />
                            {item.municipality}
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="portfolio-card-title">{item.name[language]}</h3>
                    <p className="business-redesign-description portfolio-card-description">{item.description[language]}</p>
                    <div className="business-redesign-card-actions portfolio-card-actions">
                      <button
                        type="button"
                        aria-expanded={profileExpanded}
                        aria-controls={`business-profile-${item.id}`}
                        onClick={() => setExpandedProfileId(profileExpanded ? null : item.id)}
                      >
                        {profileExpanded ? text.closeProfile : text.profile}
                      </button>
                      <InvestDeskRequestDialog
                        className="business-redesign-proposal"
                        subject="business"
                        initialNature="partnership"
                        institution={item.name[language]}
                        municipality={item.municipality}
                      >
                        {text.requestProposal}
                      </InvestDeskRequestDialog>
                    </div>
                    <div
                      className="business-redesign-profile"
                      id={`business-profile-${item.id}`}
                      role="region"
                      aria-label={`${text.profile}: ${item.name[language]}`}
                      hidden={!profileExpanded}
                    >
                      <p className="business-redesign-profile-description">{item.description[language]}</p>
                      <dl>
                        {sector && <div><dt>{text.sector}</dt><dd>{sector.title[language]}</dd></div>}
                        {item.municipality && <div><dt>{text.municipality}</dt><dd>{item.municipality}</dd></div>}
                        {item.productsAndServices?.[language] && (
                          <div>
                            <dt>{text.productsAndServices}</dt>
                            <dd>{item.productsAndServices[language]}</dd>
                          </div>
                        )}
                        {item.phone && (
                          <div>
                            <dt>{text.phone}</dt>
                            <dd><a href={`tel:${item.phone}`}>{item.phone}</a></dd>
                          </div>
                        )}
                        {item.email && (
                          <div>
                            <dt>{text.email}</dt>
                            <dd><a href={`mailto:${item.email}`}>{item.email}</a></dd>
                          </div>
                        )}
                        {item.website && (
                          <div>
                            <dt>{text.website}</dt>
                            <dd>
                              <a href={item.website} target="_blank" rel="noopener noreferrer">
                                {item.website}
                              </a>
                            </dd>
                          </div>
                        )}
                        {item.source?.name && (
                          <div>
                            <dt>{text.source}</dt>
                            <dd>
                              {item.source.url
                                ? <a href={item.source.url} target="_blank" rel="noopener noreferrer">{item.source.name}</a>
                                : item.source.name}
                            </dd>
                          </div>
                        )}
                      </dl>
                      <InvestDeskRequestDialog
                        className="business-redesign-profile-proposal"
                        subject="business"
                        initialNature="partnership"
                        institution={item.name[language]}
                        municipality={item.municipality}
                      >
                        {text.requestProposal}
                      </InvestDeskRequestDialog>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="business-redesign-empty" role="status">
              <Search size={24} aria-hidden="true" />
              <h3>{directoryItems.length ? text.noResults : text.noProfiles}</h3>
              {hasActiveFilters && (
                <button type="button" className="business-redesign-clear" onClick={clearFilters}>
                  {text.clear}
                </button>
              )}
            </div>
          )}

        </section>

      </div>
    </SiteShell>
  );
}
