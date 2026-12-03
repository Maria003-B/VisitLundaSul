"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Compass,
  Map,
  MapPin,
  Search,
  ThermometerSun,
  Users,
} from "lucide-react";
import { municipalities } from "@/data/municipalities";
import { destinations } from "@/data/destinations";
import {
  exploreCategories,
  exploreDestinations,
  publicExploreDestinations,
} from "@/data/destinos";
import { provincialStatistics } from "@/data/provincia";
import { useLanguage } from "@/app/components/language-provider";
import type { MapPoint } from "@/components/sections/MapCanvas";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { LocalizedText } from "@/types/content";

type MapPanelDestination = {
  id: string;
  pointId: string;
  municipalityId: string;
  municipality: string;
  title: LocalizedText;
  category: LocalizedText;
  image: string;
  imageAlt?: LocalizedText;
  href: string;
};

const MapCanvas = dynamic(
  () => import("@/components/sections/MapCanvas").then((module) => module.MapCanvas),
  {
    ssr: false,
    loading: () => <div className="home-map-loading" role="status">A carregar mapa…</div>,
  },
);

const climateText = {
  PT: "Clima tropical, com uma época seca, o Cacimbo, entre Maio e Setembro.",
  EN: "Tropical climate, with a dry season, Cacimbo, from May to September.",
} as const;

const cultureText = {
  PT: "A identidade cultural da Lunda Sul é marcada pela etnia Cokwe. As línguas da província são o Cokwe e o Português.",
  EN: "Lunda Sul's cultural identity is marked by the Cokwe people. The province's languages are Cokwe and Portuguese.",
} as const;

const allMunicipalitiesText = {
  PT: "No leste de Angola, a Lunda Sul tem Saurimo como capital. Escolha um município no mapa para ver o que visitar, o clima e a população.",
  EN: "In eastern Angola, Lunda Sul has Saurimo as its capital. Choose a municipality on the map to see places to visit, climate and population.",
} as const;

function normalise(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function InteractiveMapSection() {
  const { language } = useLanguage();
  const pt = language === "PT";
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [municipalityId, setMunicipalityId] = useState("all");
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [selectedDestinationId, setSelectedDestinationId] = useState<string | null>(null);

  const mapDestinations = useMemo(
    () =>
      destinations.flatMap((destination) => {
        const municipality = municipalities.find(
          (item) => item.name === destination.municipality,
        );
        const route = publicExploreDestinations.find(
          (item) => item.municipio === municipality?.id,
        );
        if (!municipality || !route) return [];
        return [{
          ...destination,
          pointId: `destination-${destination.id}`,
          municipalityId: municipality.id,
          href: `/explorar/${route.slug}`,
        }];
      }),
    [],
  );

  const allPoints: MapPoint[] = useMemo(
    () => [
      ...municipalities.map((item) => ({
        id: item.id,
        title: item.name,
        category: "municipality" as const,
        municipality: item.name,
        coordinates: item.coordinates,
      })),
      ...mapDestinations.map((item) => ({
        id: item.pointId,
        title: item.title[language],
        category: "tourism" as const,
        municipality: item.municipality,
        coordinates: item.coordinates,
      })),
    ],
    [language, mapDestinations],
  );

  const panelDestinations = useMemo(() => {
    const existingMapDestinations: MapPanelDestination[] = mapDestinations.map(
      (destination) => ({
        id: destination.id,
        pointId: destination.pointId,
        municipalityId: destination.municipalityId,
        municipality: destination.municipality,
        title: destination.title,
        category: destination.category,
        image: destination.image,
        href: destination.href,
      }),
    );
    const additionalMunicipalityDestinations: MapPanelDestination[] =
      exploreDestinations.flatMap((destination) => {
        if (
          destination.municipio !== "cacolo" &&
          destination.municipio !== "muconda"
        ) {
          return [];
        }
        const category = exploreCategories.find(
          (item) => item.id === destination.categoria,
        );
        const municipality = municipalities.find(
          (item) => item.id === destination.municipio,
        );
        if (!category || !municipality) return [];

        return [{
          id: destination.slug,
          pointId: `destination-${destination.slug}`,
          municipalityId: municipality.id,
          municipality: municipality.name,
          title: destination.title,
          category: category.label,
          image: destination.image,
          imageAlt: destination.imageAlt,
          href: `/explorar?municipio=${municipality.id}`,
        }];
      });

    return [...existingMapDestinations, ...additionalMunicipalityDestinations];
  }, [mapDestinations]);

  const suggestions = useMemo(() => {
    const term = normalise(query);
    if (!term) return [];
    return allPoints.filter((point) =>
      normalise(`${point.title} ${point.municipality}`).includes(term),
    );
  }, [allPoints, query]);

  const selectedMunicipality = municipalities.find((item) => item.id === municipalityId);
  const selectedPoint = allPoints.find((point) => point.id === selectedPointId);
  const focus = selectedPoint?.coordinates ?? null;
  const municipalityDestinations = panelDestinations.filter(
    (destination) => destination.municipalityId === municipalityId,
  );
  const targetMunicipalityHighlights = ["cacolo", "muconda"].flatMap((id) =>
    panelDestinations.filter((destination) => destination.municipalityId === id).slice(0, 1),
  );
  const populationStatistic = provincialStatistics.find(
    (item) => item.id === "population",
  );

  function choosePoint(point: MapPoint) {
    const municipality = municipalities.find(
      (item) => item.name === point.municipality,
    );
    if (!municipality) return;
    setMunicipalityId(municipality.id);
    setSelectedPointId(point.id);
    setSelectedDestinationId(point.category === "tourism" ? point.id : null);
    setQuery(point.title);
    setSearchOpen(false);
    setActiveSuggestion(0);
  }

  function chooseMunicipality(id: string) {
    setMunicipalityId(id);
    setSelectedDestinationId(null);
    setSelectedPointId(id === "all" ? null : id);
    setQuery("");
    setSearchOpen(false);
    setActiveSuggestion(0);
  }

  const destinationList = municipalityId === "all"
    ? [
        ...panelDestinations
          .filter((destination) => destination.municipalityId !== "cacolo" && destination.municipalityId !== "muconda")
          .slice(0, 1),
        ...targetMunicipalityHighlights,
      ]
    : municipalityDestinations;

  return (
    <section className="home-section home-map-section" id="mapa">
      <Container>
        <SectionHeading
          eyebrow={pt ? "Cartografia territorial" : "Territorial map"}
          title={pt ? "Explore os municípios da Lunda Sul" : "Explore the municipalities of Lunda Sul"}
          description={pt
            ? "Explore o território da Lunda Sul através do mapa interactivo e descubra os locais apresentados no portal."
            : "Explore Lunda Sul through the interactive map and discover the places featured on the portal."}
        />
        <div className="home-map-filters">
          <div className="home-map-search-wrap">
            <label className="home-map-search">
              <Search size={16} aria-hidden="true" />
              <span className="home-sr-only" id="home-map-search-label">
                {pt ? "Pesquisar no mapa" : "Search the map"}
              </span>
              <input
                type="search"
                value={query}
                placeholder={pt ? "Pesquisar" : "Search"}
                role="combobox"
                aria-labelledby="home-map-search-label"
                aria-autocomplete="list"
                aria-expanded={searchOpen && Boolean(query.trim())}
                aria-controls="home-map-suggestions"
                aria-activedescendant={
                  searchOpen && suggestions[activeSuggestion]
                    ? `home-map-suggestion-${suggestions[activeSuggestion].id}`
                    : undefined
                }
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSearchOpen(true);
                  setActiveSuggestion(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown" && suggestions.length) {
                    event.preventDefault();
                    setSearchOpen(true);
                    setActiveSuggestion((index) => (index + 1) % suggestions.length);
                  } else if (event.key === "ArrowUp" && suggestions.length) {
                    event.preventDefault();
                    setActiveSuggestion((index) =>
                      (index - 1 + suggestions.length) % suggestions.length,
                    );
                  } else if (event.key === "Enter" && query.trim()) {
                    event.preventDefault();
                    if (suggestions[activeSuggestion]) choosePoint(suggestions[activeSuggestion]);
                  } else if (event.key === "Escape") {
                    setSearchOpen(false);
                  }
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.parentElement?.parentElement?.contains(event.relatedTarget)) {
                    setSearchOpen(false);
                  }
                }}
              />
            </label>
            {searchOpen && query.trim() && (
              <div className="home-map-suggestions" id="home-map-suggestions" role="listbox">
                {suggestions.length ? suggestions.map((point, index) => (
                  <button
                    type="button"
                    role="option"
                    id={`home-map-suggestion-${point.id}`}
                    aria-selected={index === activeSuggestion}
                    key={point.id}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choosePoint(point)}
                  >
                    <MapPin size={15} aria-hidden="true" />
                    <span>{point.title}</span>
                    <small>{point.municipality}</small>
                  </button>
                )) : (
                  <p role="status">{`Sem resultados para «${query.trim()}»`}</p>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="home-map-workspace">
          <div className="home-map-frame">
            <MapCanvas
              points={allPoints}
              focus={focus}
              selectedPointId={selectedPointId}
              onSelect={choosePoint}
            />
            <div className="home-map-result-count" aria-live="polite">
              {allPoints.length} {pt ? "locais no mapa" : "locations on map"}
            </div>
          </div>
          <aside className="home-map-panel" aria-label={pt ? "Informação municipal" : "Municipality information"}>
            <div className="home-map-panel-tabs" role="group" aria-label={pt ? "Municípios" : "Municipalities"}>
              <button
                type="button"
                aria-pressed={municipalityId === "all"}
                onClick={() => chooseMunicipality("all")}
              >
                {pt ? "Todos" : "All"}
              </button>
              {municipalities.map((municipality) => (
                <button
                  type="button"
                  key={municipality.id}
                  aria-pressed={municipalityId === municipality.id}
                  onClick={() => chooseMunicipality(municipality.id)}
                >
                  {municipality.name}
                </button>
              ))}
            </div>
            <div className="home-map-panel-content" aria-live="polite">
              <div className="home-map-panel-image">
                <Image
                  src={selectedMunicipality?.image ?? "/home/RIO.jpg"}
                  alt=""
                  fill
                  sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1000px) 272px, 445px"
                  quality={90}
                />
              </div>
              <div className="home-map-panel-details">
                <div className="home-map-panel-title">
                  <h3>{selectedMunicipality?.name ?? "Lunda Sul"}</h3>
                  {selectedMunicipality?.id === "saurimo" && (
                    <span>{pt ? "Capital da província" : "Provincial capital"}</span>
                  )}
                </div>

                {selectedMunicipality ? (
                  <>
                    {selectedMunicipality.description[language] && (
                      <section className="home-map-info-block">
                        <h4><MapPin size={15} aria-hidden="true" />{pt ? "Sobre o município" : "About the municipality"}</h4>
                        <p>{selectedMunicipality.description[language]}</p>
                      </section>
                    )}
                    {selectedMunicipality.population !== undefined &&
                      selectedMunicipality.populationYear !== undefined && (
                        <section className="home-map-info-block">
                          <h4><Users size={15} aria-hidden="true" />{pt ? "Habitantes" : "Population"}</h4>
                          <p className="home-map-population">
                            {selectedMunicipality.population.toLocaleString("fr-FR").replace(/\u202f/g, " ")}
                          </p>
                          <small>{pt ? "Censo" : "Census"} {selectedMunicipality.populationYear}</small>
                        </section>
                      )}
                    <section className="home-map-info-block">
                      <h4><ThermometerSun size={15} aria-hidden="true" />{pt ? "Clima" : "Climate"}</h4>
                      <p>{climateText[language]}</p>
                    </section>
                    <section className="home-map-info-block">
                      <h4><Users size={15} aria-hidden="true" />{pt ? "O povo e a cultura" : "People and culture"}</h4>
                      <p>{cultureText[language]}</p>
                    </section>
                    {municipalityDestinations.length > 0 && (
                      <section className="home-map-info-block">
                        <h4><Compass size={15} aria-hidden="true" />{pt ? "O que visitar" : "Places to visit"}</h4>
                        <ul className="home-map-destination-list">
                          {municipalityDestinations.map((destination) => (
                            <li
                              className={selectedDestinationId === destination.pointId ? "is-selected" : undefined}
                              key={destination.id}
                            >
                              <Link href={destination.href}>
                                <Image
                                  src={destination.image}
                                  alt={destination.imageAlt?.[language] ?? ""}
                                  width={52}
                                  height={52}
                                  sizes="52px"
                                  quality={90}
                                />
                                <span>
                                  <strong>{destination.title[language]}</strong>
                                  <small>{destination.category[language]}</small>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </>
                ) : (
                  <>
                    <section className="home-map-info-block">
                      <h4><MapPin size={15} aria-hidden="true" />{pt ? "Sobre a província" : "About the province"}</h4>
                      <p>{allMunicipalitiesText[language]}</p>
                    </section>
                    <section className="home-map-info-block">
                      <h4><Map size={15} aria-hidden="true" />{pt ? "Dados da província" : "Province figures"}</h4>
                      <ul className="home-map-province-stats">
                        <li><strong>14</strong><span>{pt ? "municípios" : "municipalities"}</span></li>
                        <li><strong>77 636 km²</strong><span>{pt ? "extensão territorial" : "land area"}</span></li>
                        <li>
                          <strong>{populationStatistic?.value ?? ""}</strong>
                          <span>{pt ? "habitantes · estimativa de 2024" : "residents · 2024 estimate"}</span>
                        </li>
                      </ul>
                    </section>
                    <section className="home-map-info-block">
                      <h4><ThermometerSun size={15} aria-hidden="true" />{pt ? "Clima" : "Climate"}</h4>
                      <p>{climateText[language]}</p>
                    </section>
                    <section className="home-map-info-block">
                      <h4><Users size={15} aria-hidden="true" />{pt ? "O povo e a cultura" : "People and culture"}</h4>
                      <p>{cultureText[language]}</p>
                    </section>
                    {destinationList.length > 0 && (
                      <section className="home-map-info-block">
                        <h4><Map size={15} aria-hidden="true" />{pt ? "Destaques para visitar" : "Places to visit"}</h4>
                        <ul className="home-map-destination-list">
                          {destinationList.map((destination) => (
                            <li key={destination.id}>
                              <Link href={destination.href}>
                                <Image
                                  src={destination.image}
                                  alt={destination.imageAlt?.[language] ?? ""}
                                  width={52}
                                  height={52}
                                  sizes="52px"
                                  quality={90}
                                />
                                <span>
                                  <strong>{destination.title[language]}</strong>
                                  <small>{destination.category[language]}</small>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
