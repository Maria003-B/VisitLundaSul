"use client";

import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { municipalities } from "@/data/municipalities";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";

export function MunicipalitiesSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-municipalities" id="municipios" aria-labelledby="municipalities-title">
      <Container>
        <div className="home-municipality-intro">
          <div>
            <p className="home-eyebrow">{pt ? "Território e comunidades" : "Territory and communities"}</p>
            <h2 id="municipalities-title">{pt ? "Explore os municípios da Lunda Sul" : "Explore the municipalities of Lunda Sul"}</h2>
            <p className="home-section-description">
              {pt
                ? "Descubra as paisagens, a cultura, o património e as características locais."
                : "Discover the landscapes, culture, heritage and local character."}
            </p>
          </div>
          <Link className="home-text-link" href="/explorar">
            {pt ? "Ver no mapa" : "View on map"} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="home-municipality-grid">
          {municipalities.map((municipality) => (
            <Link key={municipality.id} className="home-municipality-card" href={`/explorar?municipio=${municipality.id}`}>
              <div className="home-municipality-top">
                <MapPin size={16} aria-hidden="true" />
                <span>{pt ? "Município" : "Municipality"}</span>
              </div>
              <h3>{municipality.name}</h3>
              <p>{municipality.description[language]}</p>
              <span className="home-municipality-more">
                {pt ? "Conhecer" : "Discover"} <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
