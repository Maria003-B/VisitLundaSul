"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent,
} from "react";
import { useLanguage } from "@/app/components/language-provider";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";
import type { InvestDeskNature } from "@/app/lib/invest-desk";
import type { InvestmentSector } from "@/app/lib/submissions";
import type { LocalizedText } from "@/types/content";

type HeroAction =
  | {
      type: "link";
      href: string;
      label: LocalizedText;
      icon?: "right" | "up";
    }
  | {
      type: "invest-desk";
      initialNature?: InvestDeskNature;
      sector?: InvestmentSector;
      label: LocalizedText;
    };

type HeroSlide = {
  id: string;
  image: string;
  imageAlt: LocalizedText;
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  actions: HeroAction[];
};

type SlideTransition = {
  from: number;
  to: number;
  direction: "next" | "previous";
};

const heroSlides: HeroSlide[] = [
  {
    id: "discover",
    image: "/home/rio1.jpg",
    imageAlt: {
      PT: "Quedas de água em degraus sobre rochas escuras, rodeadas de vegetação densa.",
      EN: "Stepped waterfalls over dark rocks, surrounded by dense vegetation.",
    },
    eyebrow: {
      PT: "PROVÍNCIA DA LUNDA SUL, ANGOLA · DESCUBRA. VISITE. INVISTA.",
      EN: "LUNDA SUL PROVINCE, ANGOLA · DISCOVER. VISIT. INVEST.",
    },
    title: {
      PT: "Descubra a Lunda Sul. Uma terra de cultura, natureza e oportunidades.",
      EN: "Discover Lunda Sul. A land of culture, nature and opportunity.",
    },
    description: {
      PT: "Explore paisagens únicas, conheça a nossa identidade cultural e descubra oportunidades para investir no futuro de Angola.",
      EN: "Explore unique landscapes, discover our cultural identity and find opportunities to invest in Angola's future.",
    },
    actions: [
      {
        type: "link",
        href: "/explorar",
        label: { PT: "Explorar a Lunda Sul", EN: "Explore Lunda Sul" },
        icon: "right",
      },
      {
        type: "link",
        href: "/investir",
        label: {
          PT: "Descobrir Oportunidades de Investimento",
          EN: "Discover Investment Opportunities",
        },
        icon: "up",
      },
      {
        type: "link",
        href: "/empresas",
        label: {
          PT: "Encontrar Empresas e Parceiros",
          EN: "Find Businesses and Partners",
        },
      },
    ],
  },
  {
    id: "diamonds",
    image: "/home/diamante-2.jpeg",
    imageAlt: {
      PT: "Diamantes lapidados de vários tamanhos sobre uma superfície escura e reflectora.",
      EN: "Cut diamonds of various sizes on a dark, reflective surface.",
    },
    eyebrow: {
      PT: "RECURSOS MINERAIS · LUNDA SUL",
      EN: "MINERAL RESOURCES · LUNDA SUL",
    },
    title: {
      PT: "Diamantes: um recurso com lugar na economia da província.",
      EN: "Diamonds: a resource with a place in the province's economy.",
    },
    description: {
      PT: "A Lunda Sul tem actividade na exploração de diamantes. Conheça o sector mineiro e as entidades que operam na região.",
      EN: "Lunda Sul has diamond-mining activity. Learn about the mining sector and the organisations operating in the region.",
    },
    actions: [
      {
        type: "link",
        href: "/empresas?sector=mining",
        label: { PT: "Ver empresas do sector", EN: "View sector businesses" },
        icon: "right",
      },
      {
        type: "invest-desk",
        sector: "mining",
        label: { PT: "Falar com o Invest Desk", EN: "Contact the Invest Desk" },
      },
    ],
  },
  {
    id: "cokwe-culture",
    image: "/home/pensador2.jpeg",
    imageAlt: {
      PT: "Escultura Cokwe de uma figura humana sentada, em madeira escura.",
      EN: "Dark-wood Cokwe sculpture of a seated human figure.",
    },
    eyebrow: {
      PT: "CULTURA COKWE · LUNDA SUL",
      EN: "COKWE CULTURE · LUNDA SUL",
    },
    title: {
      PT: "Arte Cokwe: a identidade da Lunda Sul em escultura.",
      EN: "Cokwe art: the identity of Lunda Sul in sculpture.",
    },
    description: {
      PT: "A arte e as tradições Cokwe são referências para conhecer a identidade cultural da Lunda Sul.",
      EN: "Cokwe art and traditions are key to understanding the cultural identity of Lunda Sul.",
    },
    actions: [
      {
        type: "link",
        href: "/galeria",
        label: { PT: "Viva a Cultura Cokwe", EN: "Experience Cokwe Culture" },
        icon: "right",
      },
      {
        type: "link",
        href: "/explorar",
        label: { PT: "Explorar a Lunda Sul", EN: "Explore Lunda Sul" },
        icon: "right",
      },
    ],
  },
  {
    id: "dance-tradition",
    image: "/home/dance11.jpg",
    imageAlt: {
      PT: "Grupo de dançarinas com lenços vermelhos e saias de fibras claras, posando alinhadas diante de cortinas escuras.",
      EN: "A group of dancers wearing red headscarves and light fibre skirts, posing in a line in front of dark curtains.",
    },
    eyebrow: {
      PT: "DANÇA E TRADIÇÃO",
      EN: "DANCE AND TRADITION",
    },
    title: {
      PT: "A dança que dá voz à memória e à identidade.",
      EN: "Dance gives voice to memory and identity.",
    },
    description: {
      PT: "Passos, cores e ritmos que passam de geração em geração. Descubra as expressões culturais da Lunda Sul e viva a tradição de perto.",
      EN: "Steps, colours and rhythms passed down through generations. Discover Lunda Sul's cultural expressions and experience its traditions up close.",
    },
    actions: [
      {
        type: "link",
        href: "/galeria?category=culture",
        label: { PT: "Ver a Galeria de Cultura", EN: "View the Culture Gallery" },
      },
      {
        type: "invest-desk",
        initialNature: "visit_plan",
        label: { PT: "Planear a minha visita", EN: "Plan my visit" },
      },
    ],
  },
];

const copy = {
  PT: {
    carousel: "carrossel",
    carouselLabel: "Destaques da Lunda Sul",
    slide: "Slide",
    of: "de",
    searchLabel: "Pesquisar na província",
    searchPlaceholder: "Pesquisar destinos, municípios, cultura ou investimento...",
    search: "Pesquisar",
  },
  EN: {
    carousel: "carousel",
    carouselLabel: "Lunda Sul highlights",
    slide: "Slide",
    of: "of",
    searchLabel: "Search the province",
    searchPlaceholder: "Search destinations, municipalities, culture or investment...",
    search: "Search",
  },
} as const;

export function HeroSection() {
  const { language } = useLanguage();
  const text = copy[language];
  const [activeSlide, setActiveSlide] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean | null>(null);
  const [isPointerPaused, setIsPointerPaused] = useState(false);
  const [isFocusPaused, setIsFocusPaused] = useState(false);
  const [isSearchTyping, setIsSearchTyping] = useState(false);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);
  const [slideTransition, setSlideTransition] = useState<SlideTransition | null>(null);
  const touchStartX = useRef<number | null>(null);
  const autoPlaying =
    prefersReducedMotion === false &&
    !isPointerPaused &&
    !isFocusPaused &&
    !isSearchTyping &&
    !isDocumentHidden;

  const moveToSlide = useCallback(
    (index: number) => {
      const nextSlide = (index + heroSlides.length) % heroSlides.length;
      if (nextSlide === activeSlide) return;

      if (prefersReducedMotion) {
        setSlideTransition(null);
      } else {
        setSlideTransition({
          from: activeSlide,
          to: nextSlide,
          direction: index > activeSlide ? "next" : "previous",
        });
      }

      setActiveSlide(nextSlide);
    },
    [activeSlide, prefersReducedMotion],
  );

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(motionPreference.matches);

    updatePreference();
    motionPreference.addEventListener("change", updatePreference);
    return () => motionPreference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const updateVisibility = () => {
      setIsDocumentHidden(document.visibilityState === "hidden");
    };

    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!autoPlaying) return;

    const timeout = window.setTimeout(() => {
      moveToSlide(activeSlide + 1);
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [activeSlide, autoPlaying, moveToSlide]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      (event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, select"))
    ) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveToSlide(activeSlide - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveToSlide(activeSlide + 1);
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest("a, button, input, select, textarea")) {
      touchStartX.current = null;
      return;
    }
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null) return;

    const distance = event.changedTouches[0]?.clientX;
    if (distance === undefined || Math.abs(distance - startX) < 50) return;
    moveToSlide(activeSlide + (distance < startX ? 1 : -1));
  };

  const handleMouseOver = (event: ReactMouseEvent<HTMLElement>) => {
    if (
      event.target instanceof Element &&
      event.target.closest("a, button, input, select, textarea")
    ) {
      setIsPointerPaused(true);
    }
  };

  const handleMouseOut = (event: ReactMouseEvent<HTMLElement>) => {
    const currentTarget =
      event.target instanceof Element
        ? event.target.closest("a, button, input, select, textarea")
        : null;
    const nextTarget =
      event.relatedTarget instanceof Element
        ? event.relatedTarget.closest("a, button, input, select, textarea")
        : null;

    if (currentTarget !== nextTarget) {
      setIsPointerPaused(Boolean(nextTarget));
    }
  };

  return (
    <section
      className="home-hero"
      id="sobre"
      role="region"
      aria-roledescription={text.carousel}
      aria-label={text.carouselLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseOver={handleMouseOver}
      onMouseOut={handleMouseOut}
      onFocusCapture={(event) => {
        setIsFocusPaused(
          event.target instanceof HTMLElement && event.target.matches(":focus-visible"),
        );
      }}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        setIsFocusPaused(
          nextTarget instanceof HTMLElement &&
            event.currentTarget.contains(nextTarget) &&
            nextTarget.matches(":focus-visible"),
        );
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchStartX.current = null;
      }}
    >
      <div className="home-hero-slides" aria-live={autoPlaying ? "off" : "polite"}>
        {heroSlides.map((slide, index) => {
          const isActive = index === activeSlide;
          const isEntering = slideTransition?.to === index;
          const isLeaving = slideTransition?.from === index;
          const transitionDirection = slideTransition?.direction;
          const imageLoadingProps =
            index === 0 ? { preload: true } : { loading: "eager" as const };
          return (
            <article
              className={[
                "home-hero-slide",
                isActive && "is-active",
                isEntering && `is-entering-from-${transitionDirection === "next" ? "right" : "left"}`,
                isLeaving && `is-leaving-to-${transitionDirection === "next" ? "left" : "right"}`,
              ]
                .filter(Boolean)
                .join(" ")}
              key={slide.id}
              data-slide={index + 1}
              role="group"
              aria-roledescription={text.slide.toLowerCase()}
              aria-label={`${index + 1} ${text.of} ${heroSlides.length}`}
              aria-hidden={!isActive}
              inert={!isActive}
            >
              <Image
                className="home-hero-image"
                src={slide.image}
                alt={slide.imageAlt[language]}
                fill
                sizes="100vw"
                quality={90}
                {...imageLoadingProps}
              />
              <div className="home-hero-overlay home-hero-overlay-shade" aria-hidden="true" />
              <div className="home-hero-content home-container">
                <p className="home-hero-eyebrow">{slide.eyebrow[language]}</p>
                <h1 id={`home-hero-title-${slide.id}`}>{slide.title[language]}</h1>
                <p className="home-hero-description">{slide.description[language]}</p>
                <div className="home-hero-actions">
                  {slide.actions.map((action, actionIndex) => {
                    const className = `home-button ${
                      actionIndex === 0 ? "home-button-gold" : "home-button-outline"
                    }`;
                    const content = (
                      <>
                        {action.label[language]}
                        {action.type === "link" && action.icon === "right" && (
                          <ArrowRight size={17} aria-hidden="true" />
                        )}
                        {action.type === "link" && action.icon === "up" && (
                          <ArrowUpRight size={17} aria-hidden="true" />
                        )}
                      </>
                    );

                    if (action.type === "link") {
                      return (
                        <Link className={className} href={action.href} key={`${slide.id}-${actionIndex}`}>
                          {content}
                        </Link>
                      );
                    }

                    return (
                      <InvestDeskRequestDialog
                        className={className}
                        initialNature={action.initialNature ?? "interest"}
                        initialSector={action.sector}
                        key={`${slide.id}-${actionIndex}`}
                      >
                        {content}
                      </InvestDeskRequestDialog>
                    );
                  })}
                </div>
                <div className="home-hero-footer home-hero-footer-inline">
                  <form className="home-hero-search" action="/explorar" role="search">
                    <Search size={17} aria-hidden="true" />
                    <label className="home-sr-only" htmlFor={`home-search-${slide.id}`}>
                      {text.searchLabel}
                    </label>
                    <input
                      id={`home-search-${slide.id}`}
                      name="q"
                      type="search"
                      placeholder={text.searchPlaceholder}
                      onFocus={() => setIsSearchTyping(true)}
                      onInput={() => setIsSearchTyping(true)}
                      onBlur={() => setIsSearchTyping(false)}
                    />
                    <button type="submit">{text.search}</button>
                  </form>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <button
        className="home-hero-arrow home-hero-arrow-previous"
        type="button"
        aria-label="Slide anterior"
        onClick={() => moveToSlide(activeSlide - 1)}
      >
        <ChevronLeft size={30} strokeWidth={2.5} aria-hidden="true" />
      </button>
      <button
        className="home-hero-arrow home-hero-arrow-next"
        type="button"
        aria-label="Slide seguinte"
        onClick={() => moveToSlide(activeSlide + 1)}
      >
        <ChevronRight size={30} strokeWidth={2.5} aria-hidden="true" />
      </button>

    </section>
  );
}
