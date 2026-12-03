"use client";

import { Quote } from "lucide-react";
import { testimonials } from "@/data/testimonials";
import { useLanguage } from "@/app/components/language-provider";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function TestimonialsSection() {
  const { language } = useLanguage();
  const pt = language === "PT";

  return (
    <section className="home-testimonials" id="testemunhos">
      <Container>
        <SectionHeading
          eyebrow={pt ? "Perspectivas do território" : "Perspectives on the region"}
          title={pt ? "Histórias da província" : "Stories of the province"}
          description={pt
            ? "As experiências de visitantes, empreendedores e agentes culturais ajudam a contar a história da Lunda Sul."
            : "The experiences of visitors, entrepreneurs and cultural practitioners help tell the story of Lunda Sul."}
        />
        <div className="home-testimonial-grid">
          {testimonials.map((item) => (
            <article className="home-testimonial-card" key={item.id}>
              <Quote size={22} aria-hidden="true" />
              <p>
                {item.quote?.[language] ??
                  (pt
                    ? "Testemunho em recolha e validação editorial."
                    : "Testimonial being collected and editorially verified.")}
              </p>
              <span>{item.role[language]}</span>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
