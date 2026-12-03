"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { gallery } from "@/data/gallery";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function GallerySection() {
  const { language } = useLanguage();
  const pt = language === "PT";
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const previousRef = useRef<HTMLButtonElement | null>(null);
  const nextRef = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const showPrevious = useCallback(
    () => setActiveIndex((current) => current === null ? null : (current - 1 + gallery.length) % gallery.length),
    [],
  );
  const showNext = useCallback(
    () => setActiveIndex((current) => current === null ? null : (current + 1) % gallery.length),
    [],
  );

  useEffect(() => {
    if (activeIndex === null) {
      triggerRef.current?.focus();
      return;
    }

    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
      if (event.key === "Tab") {
        const controls = [closeRef.current, previousRef.current, nextRef.current].filter(
          (control): control is HTMLButtonElement => control !== null,
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, close, showNext, showPrevious]);

  const activeItem = activeIndex === null ? null : gallery[activeIndex];

  return (
    <section className="home-section home-gallery" id="galeria">
      <Container>
        <SectionHeading
          eyebrow={pt ? "Essência da Lunda" : "The spirit of Lunda"}
          title={pt ? "Histórias da Lunda Sul em imagens" : "Stories of Lunda Sul in pictures"}
          description={pt
            ? "Uma janela para a natureza, a cultura e as paisagens da província."
            : "A window into the province's nature, culture and landscapes."}
          href="/galeria"
          action={pt ? "Explorar a galeria" : "Explore the gallery"}
        />
        <div className="home-gallery-grid">
          {gallery.map((item, index) => (
            <button
              className={`home-gallery-item home-gallery-item-${index + 1}`}
              type="button"
              key={item.id}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setActiveIndex(index);
              }}
              aria-label={`${pt ? "Ampliar" : "Enlarge"}: ${item.title[language]}`}
            >
              <Image
                src={item.image}
                alt={item.alt[language]}
                fill
                sizes="(max-width: 760px) 50vw, 25vw"
                className="object-cover"
                style={{ objectPosition: item.focal ?? "50% 50%" }}
                quality={90}
              />
              <span className="home-gallery-caption">
                <small>{item.category[language]}</small>
                <strong>{item.title[language]}</strong>
                <Expand size={18} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </Container>
      {activeItem && activeIndex !== null && (
        <div
          className="home-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title[language]}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <button ref={closeRef} className="home-lightbox-close" type="button" onClick={close} aria-label={pt ? "Fechar galeria" : "Close gallery"}>
            <X size={24} aria-hidden="true" />
          </button>
          <button ref={previousRef} className="home-lightbox-previous" type="button" onClick={showPrevious} aria-label={pt ? "Imagem anterior" : "Previous image"}>
            <ArrowLeft size={24} aria-hidden="true" />
          </button>
          <figure>
            <Image
              src={activeItem.image}
              alt={activeItem.alt[language]}
              fill
              sizes="90vw"
              className="object-cover"
              style={{ objectPosition: activeItem.focal ?? "50% 50%" }}
              quality={90}
            />
            <figcaption>{activeItem.title[language]} · {activeItem.category[language]}</figcaption>
          </figure>
          <button ref={nextRef} className="home-lightbox-next" type="button" onClick={showNext} aria-label={pt ? "Imagem seguinte" : "Next image"}>
            <ArrowRight size={24} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
