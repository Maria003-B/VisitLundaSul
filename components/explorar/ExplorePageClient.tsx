"use client";

import Link from "next/link";
import Image from "next/image";
import {
  useMemo,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import {
  CalendarDays,
  ChevronDown,
  MapPin,
  Plane,
  Search,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/app/components/language-provider";
import {
  exploreAccessOptions,
  exploreCategories,
  publicExploreDestinations,
  exploreMunicipalities,
  type ExploreAccess,
  type ExploreCategory,
  type ExploreMunicipality,
} from "@/data/destinos";
import { exploreFaq } from "@/data/faq-explorar";
import { exploreContent } from "@/data/explorar-content";
import { DestinoCard } from "@/components/explorar/DestinoCard";
import {
  practicalInformation,
  type PracticalInformationIcon,
} from "@/data/info-pratica";
import {
  itineraries,
  type ItineraryFocus,
  type TripLength,
} from "@/data/roteiros";
import { Container } from "@/components/ui/Container";
import styles from "@/app/explorar/explore.module.css";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";
import { getSupportWhatsAppUrl } from "@/app/lib/support";
import type { BackofficeContentEntry } from "@/app/lib/backoffice-models";

type Filters = {
  municipio: ExploreMunicipality | "todos";
  categoria: ExploreCategory | "todas";
  acesso: ExploreAccess | "qualquer";
  query: string;
};

const defaultFilters: Filters = {
  municipio: "todos",
  categoria: "todas",
  acesso: "qualquer",
  query: "",
};
const filterChangeEvent = "visitlundasul:explore-filter-change";

const municipalityIds: readonly (ExploreMunicipality | "todos")[] =
  exploreMunicipalities.map((item) => item.id);
const categoryIds: readonly (ExploreCategory | "todas")[] =
  exploreCategories.map((item) => item.id);
const accessIds: readonly (ExploreAccess | "qualquer")[] =
  exploreAccessOptions.map((item) => item.id);
const municipalityFilterIds = new Set<string>(municipalityIds);
const categoryFilterIds = new Set<string>(categoryIds);
const accessFilterIds = new Set<string>(accessIds);

function isCategory(value: string | undefined): value is ExploreCategory {
  return value !== undefined && value !== "todas" && categoryFilterIds.has(value);
}

function isAccess(value: string | undefined): value is ExploreAccess {
  return value !== undefined && value !== "qualquer" && accessFilterIds.has(value);
}

function isMunicipalityFilter(value: string | undefined): value is Filters["municipio"] {
  return value !== undefined && municipalityFilterIds.has(value);
}

function isCategoryFilter(value: string): value is Filters["categoria"] {
  return categoryFilterIds.has(value);
}

function isAccessFilter(value: string): value is Filters["acesso"] {
  return accessFilterIds.has(value);
}

function normalizeFilters(values: {
  municipio?: string;
  categoria?: string;
  acesso?: string;
  q?: string;
}): Filters {
  return {
    municipio: isMunicipalityFilter(values.municipio)
      ? values.municipio
      : "todos",
    categoria: values.categoria === "todas" || isCategory(values.categoria)
      ? values.categoria
      : "todas",
    acesso: values.acesso === "qualquer" || isAccess(values.acesso)
      ? values.acesso
      : "qualquer",
    query: values.q ?? "",
  };
}

function readFiltersFromSearch(search: string): Filters {
  const params = new URLSearchParams(search);
  return normalizeFilters({
    municipio: params.get("municipio") ?? undefined,
    categoria: params.get("categoria") ?? undefined,
    acesso: params.get("acesso") ?? undefined,
    q: params.get("q") ?? undefined,
  });
}

function subscribeToSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(filterChangeEvent, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(filterChangeEvent, callback);
  };
}

function getSearchSnapshot() {
  return window.location.search;
}

function getServerSearchSnapshot() {
  return "";
}

function createSearchString(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.municipio !== "todos") params.set("municipio", filters.municipio);
  if (filters.categoria !== "todas") params.set("categoria", filters.categoria);
  if (filters.acesso !== "qualquer") params.set("acesso", filters.acesso);
  if (filters.query.trim()) params.set("q", filters.query.trim());
  return params.toString();
}

function writeFiltersToLocation(filters: Filters) {
  const query = createSearchString(filters);
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextUrl !== currentUrl) {
    window.history.replaceState(window.history.state, "", nextUrl);
    window.dispatchEvent(new Event(filterChangeEvent));
  }
}

const practicalIcons = {
  access: Plane,
  season: Sun,
  transport: MapPin,
} satisfies Record<PracticalInformationIcon, LucideIcon>;

const publishedDestinationCategories: Record<string, { PT: string; EN: string }> = {
  nature: { PT: "Natureza", EN: "Nature" },
  culture: { PT: "Cultura", EN: "Culture" },
  food: { PT: "Gastronomia", EN: "Food" },
  industry: { PT: "Vida e actividade", EN: "Life and activity" },
};

export function ExplorePageClient({
  publishedDestinations = [],
}: {
  publishedDestinations?: BackofficeContentEntry[];
}) {
  const { language } = useLanguage();
  const search = useSyncExternalStore(
    subscribeToSearch,
    getSearchSnapshot,
    getServerSearchSnapshot,
  );
  const filters = useMemo(() => readFiltersFromSearch(search), [search]);
  const [itineraryDays, setItineraryDays] = useState<TripLength>(2);
  const [itineraryFocus, setItineraryFocus] =
    useState<ItineraryFocus>("equilibrado");

  const filteredDestinations = useMemo(() => {
    const query = filters.query.trim().toLocaleLowerCase(
      language === "PT" ? "pt-AO" : "en",
    );

    return publicExploreDestinations.filter((destination) => {
      if (filters.municipio !== "todos" && destination.municipio !== filters.municipio) {
        return false;
      }
      if (filters.categoria !== "todas" && destination.categoria !== filters.categoria) {
        return false;
      }
      if (filters.acesso !== "qualquer" && destination.access !== filters.acesso) {
        return false;
      }
      if (!query) return true;

      const searchableText = [
        destination.title[language],
        destination.description[language],
        destination.municipio,
        destination.accessLabel[language],
        destination.season[language],
        destination.idealFor[language],
        ...destination.tags.map((tag) => tag[language]),
      ]
        .join(" ")
        .toLocaleLowerCase(language === "PT" ? "pt-AO" : "en");

      return searchableText.includes(query);
    });
  }, [filters, language]);

  const content = exploreContent;
  const activeFilters =
    filters.municipio !== "todos" ||
    filters.categoria !== "todas" ||
    filters.acesso !== "qualquer" ||
    filters.query.trim().length > 0;
  const countText = content.resultCount[language]
    .replace("{shown}", String(filteredDestinations.length))
    .replace("{total}", String(publicExploreDestinations.length));
  const currentItinerary = itineraries[itineraryDays][itineraryFocus];
  const visitorSupportWhatsAppUrl = getSupportWhatsAppUrl(
    language === "PT"
      ? "Olá VisitLundaSul, gostaria de apoio para planear uma visita à Lunda Sul."
      : "Hello VisitLundaSul, I would like support planning a visit to Lunda Sul.",
  );
  const itineraryGridClass = [
    styles.itineraryGrid,
    itineraryDays === 1
      ? styles.itineraryGridOne
      : itineraryDays === 2
        ? styles.itineraryGridTwo
        : styles.itineraryGridThree,
  ].join(" ");
  const selectedMunicipality = exploreMunicipalities.find(
    (item) => item.id === filters.municipio,
  );

  const updateFilters = (updates: Partial<Filters>) => {
    writeFiltersToLocation({ ...filters, ...updates });
  };

  const clearFilters = () => updateFilters(defaultFilters);

  const handleMunicipalityKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
  ) => {
    const currentIndex = municipalityIds.indexOf(filters.municipio);
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % municipalityIds.length;
    if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + municipalityIds.length) % municipalityIds.length;
    }
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = municipalityIds.length - 1;
    if (nextIndex === currentIndex) return;

    event.preventDefault();
    const nextMunicipality = municipalityIds[nextIndex];
    updateFilters({ municipio: nextMunicipality });
    document.getElementById(`municipality-tab-${nextMunicipality}`)?.focus();
  };

  return (
    <div className={styles.explorePage}>
      <section className={styles.pageHeader} aria-labelledby="explore-title">
        <Container>
          <nav className={styles.breadcrumb} aria-label={content.breadcrumbLabel[language]}>
            <Link href="/">{content.breadcrumbHome[language]}</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{content.breadcrumbCurrent[language]}</span>
          </nav>
          <header className={styles.headerContent}>
            <p className={styles.eyebrow}>{content.eyebrow[language]}</p>
            <h1 id="explore-title">{content.title[language]}</h1>
            <p className={styles.introduction}>{content.introduction[language]}</p>
          </header>
        </Container>
      </section>

      <section className={styles.filtersSection} aria-labelledby="explore-filters-title">
        <Container>
          <h2 className={styles.visuallyHidden} id="explore-filters-title">
            {content.filtersTitle[language]}
          </h2>
          <div className={styles.filterPanel}>
            <div
              className={styles.municipalityTabs}
              role="tablist"
              aria-label={content.municipalityTabsLabel[language]}
            >
              {exploreMunicipalities.map((municipality) => (
                <button
                  type="button"
                  role="tab"
                  id={`municipality-tab-${municipality.id}`}
                  aria-controls="destination-results-panel"
                  aria-selected={filters.municipio === municipality.id}
                  tabIndex={filters.municipio === municipality.id ? 0 : -1}
                  className={filters.municipio === municipality.id ? styles.tabSelected : ""}
                  key={municipality.id}
                  onClick={() => updateFilters({ municipio: municipality.id })}
                  onKeyDown={handleMunicipalityKeyDown}
                >
                  {municipality.label[language]}
                </button>
              ))}
            </div>
            <div className={styles.filterControls}>
              <label className={styles.searchControl}>
                <span className={styles.visuallyHidden}>
                  {content.searchLabel[language]}
                </span>
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  value={filters.query}
                  placeholder={content.searchPlaceholder[language]}
                  onChange={(event) => updateFilters({ query: event.target.value })}
                />
              </label>
              <label>
                <span className={styles.visuallyHidden}>
                  {content.categoryLabel[language]}
                </span>
                <select
                  value={filters.categoria}
                  aria-label={content.categoryLabel[language]}
                  onChange={(event) =>
                    isCategoryFilter(event.currentTarget.value) &&
                    updateFilters({ categoria: event.currentTarget.value })
                  }
                >
                  {exploreCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label[language]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className={styles.visuallyHidden}>
                  {content.accessibilityLabel[language]}
                </span>
                <select
                  value={filters.acesso}
                  aria-label={content.accessibilityLabel[language]}
                  onChange={(event) =>
                    isAccessFilter(event.currentTarget.value) &&
                    updateFilters({ acesso: event.currentTarget.value })
                  }
                >
                  {exploreAccessOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label[language]}
                    </option>
                  ))}
                </select>
              </label>
              {activeFilters && (
                <button
                  className={styles.clearButton}
                  type="button"
                  onClick={clearFilters}
                >
                  {content.clearFilters[language]}
                </button>
              )}
            </div>
          </div>
        </Container>
      </section>

      <section className={styles.resultsSection} aria-labelledby="destination-results-title">
        <Container>
          <h2 className={styles.visuallyHidden} id="destination-results-title">
            {content.resultsHeading[language]}
          </h2>
          <p className={styles.resultCount} aria-live="polite">
            {countText}
          </p>
          <div
            className={
              filteredDestinations.length > 0
                ? [
                    styles.destinationGrid,
                    filteredDestinations.length === 2
                      ? styles.destinationGridTwo
                      : filteredDestinations.length === 1
                        ? styles.destinationGridSingle
                        : "",
                    "portfolio-grid",
                  ].filter(Boolean).join(" ")
                : undefined
            }
            id="destination-results-panel"
            role="tabpanel"
            aria-labelledby={`municipality-tab-${selectedMunicipality?.id ?? "todos"}`}
            tabIndex={0}
          >
            {filteredDestinations.length > 0 ? (
              filteredDestinations.map((destination) => (
                <DestinoCard
                  destination={destination}
                  language={language}
                  key={destination.slug}
                />
              ))
            ) : (
              <div className={styles.emptyState} role="status">
                <p>{content.noResults[language]}</p>
                <button type="button" onClick={clearFilters}>
                  {content.clearFilters[language]}
                </button>
              </div>
            )}
          </div>
        </Container>
      </section>

      {publishedDestinations.length > 0 && (
        <section className={styles.resultsSection} aria-labelledby="published-destinations-title">
          <Container>
            <h2 id="published-destinations-title" className={styles.publishedDestinationsTitle}>
              {language === "PT" ? "Mais locais para descobrir" : "More places to discover"}
            </h2>
            <div className={`${styles.destinationGrid} portfolio-grid`}>
              {publishedDestinations.map((entry) => (
                <article className={`${styles.destinationCard} portfolio-card flex flex-col`} key={entry.id}>
                  <div className={styles.destinationImage}>
                    <Image
                      src={entry.payload.image}
                      alt={entry.payload.titlePT}
                      fill
                      sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                      className={styles.destinationCardImage}
                      quality={90}
                      unoptimized
                    />
                  </div>
                  <div className={styles.destinationBody}>
                    <div className={styles.destinationMeta}>
                      <strong>{entry.payload.municipality}</strong>
                      <span aria-hidden="true">·</span>
                      <span>
                        {publishedDestinationCategories[entry.payload.category]?.[language]}
                      </span>
                    </div>
                    <h3 className={`${styles.destinationTitle} portfolio-card-title`}>
                      {language === "PT" || !entry.payload.titleEN
                        ? entry.payload.titlePT
                        : entry.payload.titleEN}
                    </h3>
                    <p className={`${styles.destinationDescription} portfolio-card-description`}>
                      {language === "PT" || !entry.payload.summaryEN
                        ? entry.payload.summaryPT
                        : entry.payload.summaryEN}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section
        className={styles.itinerarySection}
        aria-labelledby="itinerary-title"
        id="roteiro"
      >
        <Container>
          <div className={styles.itineraryPanel}>
            <div className={styles.itineraryHeading}>
              <div>
                <p className={styles.eyebrow}>{content.itineraryEyebrow[language]}</p>
                <h2 id="itinerary-title">{content.itineraryTitle[language]}</h2>
              </div>
              <div className={styles.itineraryControls}>
                <div
                  className={styles.controlTabs}
                  role="group"
                  aria-label={content.itineraryDurationLabel[language]}
                >
                  {content.durationOptions.map((option) => (
                    <button
                      type="button"
                      aria-pressed={itineraryDays === option.days}
                      className={itineraryDays === option.days ? styles.dayTabSelected : ""}
                      key={option.days}
                      onClick={() => setItineraryDays(option.days)}
                    >
                      {option.label[language]}
                    </button>
                  ))}
                </div>
                <div
                  className={styles.controlTabs}
                  role="group"
                  aria-label={content.itineraryFocusLabel[language]}
                >
                  {content.focusOptions.map((option) => (
                    <button
                      type="button"
                      aria-pressed={itineraryFocus === option.id}
                      className={itineraryFocus === option.id ? styles.focusTabSelected : ""}
                      key={option.id}
                      onClick={() => setItineraryFocus(option.id)}
                    >
                      {option.label[language]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div
              className={itineraryGridClass}
              aria-live="polite"
            >
              {currentItinerary.map((day) => (
                <article className={styles.itineraryCard} key={day.day}>
                  <div className={styles.dayMarker}>
                    <CalendarDays size={17} aria-hidden="true" />
                    <span>{content.day[language]} {String(day.day).padStart(2, "0")}</span>
                  </div>
                  <h3>{day.title[language]}</h3>
                  <div className={styles.dayPeriods}>
                    {day.blocks.map((block) => (
                      <div key={block.period}>
                        <h4>{content.periods[block.period][language]}</h4>
                        <p>{block.text[language]}</p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
            <footer className={styles.itineraryFooter}>
              <p>{content.noReservations[language]}</p>
            </footer>
          </div>
        </Container>
      </section>

      <section className={styles.practicalSection} aria-labelledby="practical-title">
        <Container>
          <h2 id="practical-title">{content.practicalTitle[language]}</h2>
          <div className={styles.practicalGrid}>
            {practicalInformation.map((item) => {
              const Icon = practicalIcons[item.icon];
              return (
                <article className={styles.practicalCard} key={item.id}>
                  <Icon size={22} aria-hidden="true" />
                  <h3>{item.title[language]}</h3>
                  <p>{item.description[language]}</p>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <section className={styles.faqSection} aria-labelledby="explore-faq-title">
        <Container>
          <h2 id="explore-faq-title">{content.faqTitle[language]}</h2>
          <div className={`${styles.faqList} divide-y divide-slate-200`}>
            {exploreFaq.map((item) => (
              <details key={item.id}>
                <summary>
                  <span>{item.question[language]}</span>
                  <ChevronDown
                    className={styles.faqChevron}
                    size={17}
                    aria-hidden="true"
                  />
                </summary>
                <p>{item.answer[language]}</p>
              </details>
            ))}
          </div>
          <div className={styles.supportActions}>
            {visitorSupportWhatsAppUrl ? (
              <a
                className="explore-support-button"
                href={visitorSupportWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {language === "PT" ? "Falar com a Equipa de Apoio ao Visitante" : "Talk to Visitor Support"}
              </a>
            ) : (
              <InvestDeskRequestDialog
                className="explore-support-button"
                initialNature="tourism_general"
              >
                {language === "PT" ? "Falar com a Equipa de Apoio ao Visitante" : "Talk to Visitor Support"}
              </InvestDeskRequestDialog>
            )}
            <InvestDeskRequestDialog
              className="explore-reference-link"
              initialTab="track"
            >
              {language === "PT" ? "Já tem uma referência? Acompanhar pedido" : "Already have a reference? Track your request"}
            </InvestDeskRequestDialog>
          </div>
        </Container>
      </section>
    </div>
  );
}
