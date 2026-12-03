"use client";

import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronRight,
  Image as ImageIcon,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  galleryPageCategories,
  galleryPageItems,
  type GalleryPageCategory,
} from "@/data/gallery-page";
import { municipalities } from "@/data/municipalities";
import { SiteShell } from "@/app/components/site-shell";
import { useLanguage } from "@/app/components/language-provider";
import { EditorialImageHeader } from "@/components/sections/EditorialImageHeader";
import { GallerySubmissionDialog } from "./gallery-submission-dialog";

const copy = {
  PT: {
    eyebrow: "Arquivo visual · Lunda Sul",
    title: "Galeria multimédia",
    intro: "Descubra imagens de paisagens, cultura, gastronomia e actividade na Lunda Sul.",
    upload: "Carregar Imagem / Vídeo",
    uploadUnavailable: "O carregamento está indisponível: configure o armazenamento do portal.",
    itemCount: "registos",
    filter: "Filtrar por categoria",
    mediaType: "Tipo de conteúdo",
    allMedia: "Todos",
    photos: "Fotografias",
    videos: "Vídeos",
    municipality: "Município",
    allMunicipalities: "Todos os municípios",
    search: "Pesquisar título, legenda ou município",
    sort: "Ordenar por",
    newest: "Mais recentes",
    oldest: "Mais antigas",
    municipalityOrder: "Por município",
    highlights: "Destaques",
    showMore: "Ver mais imagens",
    noResults: "Não foram encontrados conteúdos para estes filtros.",
    open: "Ampliar",
    close: "Fechar galeria",
    previous: "Imagem anterior",
    next: "Imagem seguinte",
    image: "Imagem",
    rightsTitle: "Créditos e direitos de imagem",
    rightsText:
      "Os créditos e as condições de utilização são indicados quando disponíveis. Para reproduzir um conteúdo, obtenha autorização dos titulares dos direitos.",
    source: "Acervo",
  },
  EN: {
    eyebrow: "Visual archive · Lunda Sul",
    title: "Media gallery",
    intro: "Discover images of Lunda Sul's landscapes, culture, food and local activity.",
    upload: "Upload Image / Video",
    uploadUnavailable: "Uploads are unavailable: configure the portal storage.",
    itemCount: "records",
    filter: "Filter by category",
    mediaType: "Content type",
    allMedia: "All",
    photos: "Photographs",
    videos: "Videos",
    municipality: "Municipality",
    allMunicipalities: "All municipalities",
    search: "Search title, caption or municipality",
    sort: "Sort by",
    newest: "Newest",
    oldest: "Oldest",
    municipalityOrder: "By municipality",
    highlights: "Highlights",
    showMore: "View more images",
    noResults: "No content matches these filters.",
    open: "Enlarge",
    close: "Close gallery",
    previous: "Previous image",
    next: "Next image",
    image: "Image",
    rightsTitle: "Image credits and usage rights",
    rightsText:
      "Credits and usage terms are shown when available. Obtain permission from the rights holders before reproducing content.",
    source: "Archive",
  },
} as const;

function normalise(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function getApprovalTimestamp(approvedAt?: string | null) {
  if (!approvedAt) return null;
  const timestamp = Date.parse(approvedAt);
  return Number.isFinite(timestamp) ? timestamp : null;
}

function compareApprovalDate(
  left: (typeof galleryPageItems)[number],
  right: (typeof galleryPageItems)[number],
  direction: "newest" | "oldest" = "newest",
) {
  const leftTime = getApprovalTimestamp(left.approvedAt);
  const rightTime = getApprovalTimestamp(right.approvedAt);
  if (leftTime === null) return rightTime === null ? 0 : 1;
  if (rightTime === null) return -1;
  return direction === "newest" ? rightTime - leftTime : leftTime - rightTime;
}

export default function GaleriaPageClient({
  approvedItems = [],
  initialCategory = "all",
  isAdmin = false,
  isStorageConfigured = false,
}: {
  approvedItems?: typeof galleryPageItems;
  initialCategory?: GalleryPageCategory | "all";
  isAdmin?: boolean;
  isStorageConfigured?: boolean;
}) {
  const { language } = useLanguage();
  const text = copy[language];
  const galleryItems = useMemo(
    () => {
      const uniqueItems = new Map<string, (typeof galleryPageItems)[number]>();
      for (const item of [...galleryPageItems, ...approvedItems]) {
        const source = item.image.trim().toLocaleLowerCase();
        const existing = uniqueItems.get(source);
        if (!existing || (item.featured && !existing.featured)) {
          uniqueItems.set(source, item);
        }
      }
      return [...uniqueItems.values()];
    },
    [approvedItems],
  );
  const [activeCategory, setActiveCategory] =
    useState<GalleryPageCategory | "all">(initialCategory);
  const [activeMediaType, setActiveMediaType] = useState<"all" | "photo" | "video">("all");
  const [activeMunicipality, setActiveMunicipality] = useState("");
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "municipality">("newest");
  const [visibleCount, setVisibleCount] = useState(9);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isSubmissionOpen, setIsSubmissionOpen] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const submissionButtonRef = useRef<HTMLButtonElement>(null);
  const hadSubmissionOpenRef = useRef(false);
  const isLightboxOpen = selectedIndex !== null;
  const closeSubmission = useCallback(() => setIsSubmissionOpen(false), []);
  const handleSubmissionSuccess = useCallback(() => {
    setIsSubmissionOpen(false);
    setSubmissionSuccess("Conteúdo carregado.");
  }, []);

  const filteredItems = useMemo(
    () =>
      galleryItems.filter((item) => {
        const matchesCategory =
          activeCategory === "all" || item.category === activeCategory;
        const mediaType = item.mediaType ?? "photo";
        const matchesMediaType =
          activeMediaType === "all" || mediaType === activeMediaType;
        const matchesMunicipality =
          !activeMunicipality || item.municipality === activeMunicipality;
        const searchableText = normalise(
          `${item.title.PT} ${item.title.EN} ${item.description.PT} ${item.description.EN} ${item.municipality ?? ""} ${item.source?.name ?? ""}`,
        );
        return (
          matchesCategory &&
          matchesMediaType &&
          matchesMunicipality &&
          (!normalise(query) || searchableText.includes(normalise(query)))
        );
      }).sort((left, right) => {
        if (sortOrder === "municipality") {
          const leftMunicipality = left.municipality?.trim() ?? "";
          const rightMunicipality = right.municipality?.trim() ?? "";
          if (!leftMunicipality) return rightMunicipality ? 1 : 0;
          if (!rightMunicipality) return -1;
          const municipalityComparison = leftMunicipality.localeCompare(
            rightMunicipality,
            language === "PT" ? "pt-AO" : "en",
            { sensitivity: "base" },
          );
          if (municipalityComparison !== 0) return municipalityComparison;
        }
        return compareApprovalDate(
          left,
          right,
          sortOrder === "oldest" ? "oldest" : "newest",
        );
      }),
    [activeCategory, activeMediaType, activeMunicipality, galleryItems, language, query, sortOrder],
  );
  const hasActiveFilters =
    activeCategory !== "all" ||
    activeMediaType !== "all" ||
    Boolean(activeMunicipality) ||
    Boolean(query.trim());
  const featuredItems = useMemo(
    () =>
      galleryItems
        .filter((item) => item.featured)
        .sort(compareApprovalDate)
        .slice(0, 5),
    [galleryItems],
  );
  const showHighlights = !hasActiveFilters && featuredItems.length >= 3;
  const highlightedIds = new Set(
    showHighlights ? featuredItems.map((item) => item.id) : [],
  );
  const regularItems = filteredItems.filter((item) => !highlightedIds.has(item.id));
  const visibleItems = regularItems.slice(0, visibleCount);
  const selectedItem = selectedIndex === null ? null : filteredItems[selectedIndex] ?? null;

  useEffect(() => {
    if (isSubmissionOpen) {
      hadSubmissionOpenRef.current = true;
    } else if (hadSubmissionOpenRef.current) {
      submissionButtonRef.current?.focus();
      hadSubmissionOpenRef.current = false;
    }
  }, [isSubmissionOpen]);

  useEffect(() => {
    if (!isLightboxOpen) {
      previousFocusRef.current?.focus();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isLightboxOpen]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSelectedIndex((current) => current === null ? null : Math.max(0, current - 1));
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setSelectedIndex((current) =>
          current === null ? null : Math.min(filteredItems.length - 1, current + 1),
        );
        return;
      }
      if (event.key !== "Tab") return;

      const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>(
        "button:not([disabled])",
      );
      if (!buttons?.length) return;
      const firstButton = buttons[0];
      const lastButton = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [filteredItems.length, selectedIndex]);

  const showPrevious = () => {
    setSelectedIndex((current) => current === null ? null : Math.max(0, current - 1));
  };
  const showNext = () => {
    setSelectedIndex((current) =>
      current === null ? null : Math.min(filteredItems.length - 1, current + 1),
    );
  };

  return (
    <SiteShell className="gallery-page">
      <div className="gallery-redesign">
        <EditorialImageHeader
          className="gallery-redesign-hero"
          image="/home/camera1.jpg"
          imageWidth={555}
          imageHeight={260}
          imageSizes="(max-width: 680px) 100vw, (max-width: 1310px) 55vw, 721px"
        >
          <div className="gallery-redesign-container">
            <p className="gallery-redesign-eyebrow"><Camera size={16} aria-hidden="true" />{text.eyebrow}</p>
            <h1>{text.title}</h1>
            <p>{text.intro}</p>
            <div className="gallery-redesign-meta">
              <div className="gallery-redesign-count"><ImageIcon size={17} aria-hidden="true" /><strong>{galleryItems.length}</strong><span>{text.itemCount}</span></div>
              {isAdmin && isStorageConfigured && (
                <button
                  ref={submissionButtonRef}
                  type="button"
                  className="gallery-submission-trigger"
                  onClick={() => {
                    setSubmissionSuccess("");
                    setIsSubmissionOpen(true);
                  }}
                >
                  <Upload size={18} aria-hidden="true" />
                  {text.upload}
                </button>
              )}
            </div>
            {isAdmin && !isStorageConfigured && (
              <p className="gallery-submission-success" role="status">
                {text.uploadUnavailable}
              </p>
            )}
            {submissionSuccess && (
              <p className="gallery-submission-success" role="status" aria-live="polite">
                {submissionSuccess}
              </p>
            )}
          </div>
        </EditorialImageHeader>

        <section className="gallery-redesign-container gallery-redesign-content" aria-label={text.filter}>
          <div className="gallery-redesign-filters" role="group" aria-label={text.filter}>
            {galleryPageCategories.map((category) => (
              <button
                type="button"
                key={category.id}
                aria-pressed={activeCategory === category.id}
                onClick={() => {
                  setActiveCategory(category.id);
                  setVisibleCount(9);
                  setSelectedIndex(null);
                }}
              >
                {category.label[language]}
              </button>
            ))}
          </div>

          <div className="gallery-redesign-toolbar">
            <div className="gallery-redesign-media-filters" role="group" aria-label={text.mediaType}>
              {([
                ["all", text.allMedia],
                ["photo", text.photos],
                ["video", text.videos],
              ] as const).map(([type, label]) => (
                <button
                  type="button"
                  key={type}
                  aria-pressed={activeMediaType === type}
                  onClick={() => {
                    setActiveMediaType(type);
                    setVisibleCount(9);
                    setSelectedIndex(null);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="gallery-redesign-municipality">
              <select
                aria-label={text.municipality}
                value={activeMunicipality}
                onChange={(event) => {
                  setActiveMunicipality(event.target.value);
                  setVisibleCount(9);
                  setSelectedIndex(null);
                }}
              >
                <option value="">{text.allMunicipalities}</option>
                {municipalities.map(({ name: municipality }) => (
                  <option value={municipality} key={municipality}>{municipality}</option>
                ))}
              </select>
            </label>
            <label className="gallery-redesign-search">
              <input
                type="search"
                value={query}
                aria-label={text.search}
                placeholder={text.search}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setVisibleCount(9);
                  setSelectedIndex(null);
                }}
              />
            </label>
            <label className="gallery-redesign-sort">
              <select
                aria-label={text.sort}
                value={sortOrder}
                onChange={(event) => {
                  setSortOrder(event.target.value as typeof sortOrder)
                  setVisibleCount(9);
                }}
              >
                <option value="newest">{text.newest}</option>
                <option value="oldest">{text.oldest}</option>
                <option value="municipality">{text.municipalityOrder}</option>
              </select>
            </label>
          </div>

          <p className="gallery-redesign-results" aria-live="polite">
            {filteredItems.length} {text.itemCount}
          </p>

          {showHighlights && (
            <section className="gallery-redesign-highlights" aria-labelledby="gallery-highlights-title">
              <h2 id="gallery-highlights-title">{text.highlights}</h2>
              <div className="gallery-redesign-highlight-grid">
                {featuredItems.map((item) => {
                  const category = galleryPageCategories.find((entry) => entry.id === item.category);
                  return (
                    <button
                      className="gallery-redesign-highlight-card"
                      key={item.id}
                      type="button"
                      onClick={(event) => {
                        const index = filteredItems.findIndex((entry) => entry.id === item.id);
                        if (index >= 0) {
                          previousFocusRef.current = event.currentTarget;
                          setSelectedIndex(index);
                        }
                      }}
                      aria-label={`${text.open}: ${item.title[language]}`}
                    >
                      <span className="gallery-redesign-highlight-image">
                        <Image
                          src={item.mediaType === "video" ? item.coverImage ?? item.image : item.image}
                          alt={item.alt[language]}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 980px) 33vw, 225px"
                          className="object-cover"
                          quality={90}
                          unoptimized={(item.mediaType === "video"
                            ? item.coverImage ?? item.image
                            : item.image).startsWith("http")}
                        />
                      </span>
                      <span className="gallery-redesign-highlight-category">{category?.label[language]}</span>
                      <span className="gallery-redesign-highlight-title">{item.title[language]}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <div className="gallery-redesign-grid portfolio-grid">
            {visibleItems.length ? visibleItems.map((item) => {
              const index = filteredItems.findIndex((entry) => entry.id === item.id);
              const category = galleryPageCategories.find((entry) => entry.id === item.category);
              return (
                <article className="gallery-redesign-card portfolio-card" key={item.id}>
                  <div className="gallery-redesign-image">
                    {item.mediaType === "video" ? (
                      <video
                        src={item.image}
                        aria-label={item.alt[language]}
                        controls
                        preload="none"
                      />
                    ) : (
                      <Image
                        src={item.image}
                        alt={item.alt[language]}
                        fill
                        preload={index === 0}
                        sizes="(max-width: 640px) 100vw, (max-width: 980px) 50vw, 380px"
                        className="object-cover"
                        quality={90}
                        unoptimized={item.image.startsWith("http")}
                      />
                    )}
                  </div>
                  <div className="gallery-redesign-card-copy">
                    <div className="gallery-redesign-card-meta">
                      <span>{category?.label[language]}</span>
                    </div>
                    <small
                      className="gallery-redesign-municipality-name"
                      aria-hidden={!item.municipality}
                    >
                      {item.municipality ?? ""}
                    </small>
                    <h2 className="portfolio-card-title">{item.title[language]}</h2>
                    <p className="portfolio-card-description">{item.description[language]}</p>
                    {item.source && (
                      <small>
                        {text.source}:{" "}
                        {item.source.url ? (
                          <a href={item.source.url} target="_blank" rel="noreferrer">
                            {item.source.name}
                          </a>
                        ) : item.source.name}
                      </small>
                    )}
                    <footer className="gallery-redesign-card-actions portfolio-card-actions">
                      <button
                        type="button"
                        className="gallery-redesign-open"
                        onClick={(event) => {
                          previousFocusRef.current = event.currentTarget;
                          setSelectedIndex(index);
                        }}
                        aria-label={`${text.open}: ${item.title[language]}`}
                      >
                        {text.open}<ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </footer>
                  </div>
                </article>
              );
            }) : (
              !showHighlights && (
                <p className="gallery-redesign-empty" role="status">{text.noResults}</p>
              )
            )}
          </div>
          {visibleItems.length < regularItems.length && (
            <button
              className="gallery-redesign-more"
              type="button"
              onClick={() =>
                setVisibleCount((current) =>
                  Math.min(current + 9, regularItems.length),
                )
              }
            >
              {text.showMore}
            </button>
          )}
        </section>

        <aside className="gallery-redesign-rights">
          <div className="gallery-redesign-container">
            <h2>{text.rightsTitle}</h2>
            <p>{text.rightsText}</p>
          </div>
        </aside>
      </div>

      {selectedItem && selectedIndex !== null && (
        <div className="gallery-redesign-lightbox-backdrop" onMouseDown={() => setSelectedIndex(null)}>
          <div
            ref={dialogRef}
            className="gallery-redesign-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            tabIndex={-1}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              ref={closeButtonRef}
              type="button"
              className="gallery-redesign-lightbox-close"
              aria-label={text.close}
              onClick={() => {
                setSelectedIndex(null);
              }}
            >
              <X size={21} aria-hidden="true" />
            </button>
            {selectedIndex > 0 && (
              <button type="button" className="gallery-redesign-lightbox-nav gallery-redesign-previous" aria-label={text.previous} onClick={showPrevious}>
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
            )}
            {selectedIndex < filteredItems.length - 1 && (
              <button type="button" className="gallery-redesign-lightbox-nav gallery-redesign-next" aria-label={text.next} onClick={showNext}>
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            )}
            <div className="gallery-redesign-lightbox-image">
              {selectedItem.mediaType === "video" ? (
                <video src={selectedItem.image} aria-label={selectedItem.alt[language]} controls />
              ) : (
                <>
                  <Image src={selectedItem.image} alt={selectedItem.alt[language]} fill sizes="(max-width: 532px) 100vw, 500px" quality={90} className="object-contain" preload unoptimized />
                </>
              )}
            </div>
            <div className="gallery-redesign-lightbox-caption">
              <p>{galleryPageCategories.find((category) => category.id === selectedItem.category)?.label[language]}</p>
              <h2 id="gallery-lightbox-title" aria-live="polite">{selectedItem.title[language]}</h2>
              <p>{selectedItem.description[language]}</p>
              {selectedItem.source && (
                <small>
                  {text.source}:{" "}
                  {selectedItem.source.url ? (
                    <a href={selectedItem.source.url} target="_blank" rel="noreferrer">
                      {selectedItem.source.name}
                    </a>
                  ) : selectedItem.source.name}
                </small>
              )}
            </div>
          </div>
        </div>
      )}
      {isAdmin && isStorageConfigured && isSubmissionOpen && (
        <GallerySubmissionDialog
          onClose={closeSubmission}
          onSuccess={handleSubmissionSuccess}
        />
      )}
    </SiteShell>
  );
}
