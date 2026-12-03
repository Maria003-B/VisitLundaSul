"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera } from "lucide-react";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";

export function HeritageSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-heritage" id="cultura">
      <Container>
        <div className="home-heritage-feature">
          <div className="home-heritage-copy">
            <p className="home-eyebrow">{pt ? "Património vivo · Cultura Cokwe" : "Living heritage · Cokwe culture"}</p>
            <h2>{pt ? "Tchianda: dança, memória e identidade Cokwe" : "Tchianda: dance, memory and Cokwe identity"}</h2>
            <p className="home-heritage-description">
              {pt
                ? "A Tchianda é um estilo musical e uma dança de origem Lunda-Cokwe que reúne música, canto e dança, acompanhada pela ngoma."
                : "Tchianda is a Lunda-Cokwe musical style and dance that brings together music, singing and dance, accompanied by the ngoma."}
            </p>
            <dl className="home-heritage-facts">
              <div>
                <dt>{pt ? "Significado e importância" : "Meaning and significance"}</dt>
                <dd>
                  {pt
                    ? "Música, canto, dança e ngoma fazem da Tchianda uma expressão colectiva da cultura Lunda-Cokwe."
                    : "Music, singing, dance and the ngoma make Tchianda a collective expression of Lunda-Cokwe culture."}
                </dd>
              </div>
              <div>
                <dt>{pt ? "Características e contextos" : "Characteristics and contexts"}</dt>
                <dd>
                  {pt
                    ? "A Tchianda é reconhecida como Património Cultural Imaterial Nacional."
                    : "Tchianda is recognised as National Intangible Cultural Heritage."}
                </dd>
              </div>
              <div>
                <dt>{pt ? "Transmissão cultural" : "Cultural transmission"}</dt>
                <dd>
                  {pt
                    ? "Grupos de dança, mestres, festivais e artistas contribuem para a transmissão desta expressão cultural."
                    : "Dance groups, masters, festivals and artists help pass this cultural expression on."}
                </dd>
              </div>
            </dl>
            <p className="home-heritage-visitor-note">
              <Camera size={15} aria-hidden="true" />
              {pt
                ? "Para o visitante, assistir a uma apresentação é uma forma respeitosa de conhecer a cultura Cokwe. Sempre que possível, peça autorização antes de filmar ou fotografar."
                : "For visitors, attending a performance is a respectful way to learn about Cokwe culture. Whenever possible, ask permission before filming or taking photographs."}
            </p>
            <Link className="home-button home-button-dark" href="/galeria">
              {pt ? "Descobrir Cultura & Tradições" : "Discover culture & traditions"}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="home-heritage-image">
            <Image
              src="/home/danca.jpg"
              alt={pt ? "Dançarino com máscara e traje tradicional numa manifestação cultural." : "Dancer wearing a mask and traditional attire at a cultural performance."}
              fill
              sizes="(max-width: 760px) 100vw, 48vw"
              className="object-cover"
              style={{ objectPosition: "50% 10%" }}
              quality={90}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
