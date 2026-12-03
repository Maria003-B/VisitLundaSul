"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { destinations } from "@/data/destinations";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";

export function DestinationsSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-section home-destinations" id="destinos">
      <Container>
        <SectionHeading
          eyebrow={pt ? "Viva esta experiência" : "Experience the region"}
          title={pt ? "Destinos inesquecíveis da Lunda Sul" : "Unforgettable destinations in Lunda Sul"}
          description={pt
            ? "Conheça os destaques da região, das paisagens fluviais ao centro urbano de Saurimo."
            : "Discover regional highlights, from river landscapes to the urban centre of Saurimo."}
          href="/explorar"
          action={pt ? "Ver todos os destinos" : "See all destinations"}
        />
        <div className="home-destination-grid portfolio-grid">
          {destinations.slice(0, 3).map((destination, index) => (
            <article key={destination.id} className={`home-destination-card home-destination-card-${index + 1} portfolio-card`}>
              <div className="home-destination-image">
                <Image
                  src={destination.image}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 100vw, 33vw"
                  className="object-cover"
                  style={{ objectPosition: destination.focal ?? "50% 50%" }}
                  quality={90}
                />
              </div>
              <div className="home-destination-copy">
                <div className="home-destination-meta">
                  <span className="home-location"><MapPin size={14} aria-hidden="true" />{destination.municipality}</span>
                </div>
                <div className="home-destination-title-row">
                  <h3 className="portfolio-card-title">{destination.title[language]}</h3>
                  <span className="home-destination-category">{destination.category[language]}</span>
                </div>
                <p className="portfolio-card-description">{destination.description[language]}</p>
                <div className="home-destination-actions portfolio-card-actions">
                  <Link className="home-destination-detail" href={`/explorar?municipio=${destination.municipality.toLowerCase()}`}>
                    {pt ? "Conhecer Destino" : "Discover destination"} <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  <InvestDeskRequestDialog
                    className="home-destination-plan"
                    initialNature="visit_plan"
                    initialSector="tourism"
                    municipality={destination.municipality}
                    initialDescription={`Pretendo planear uma visita a ${destination.title.PT}.`}
                  >
                    {pt ? "Planear a Sua Visita" : "Plan your visit"} <ArrowRight size={15} aria-hidden="true" />
                  </InvestDeskRequestDialog>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
