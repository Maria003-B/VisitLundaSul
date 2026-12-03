"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/app/components/language-provider";
import {
  exploreCategories,
  exploreMunicipalities,
  type ExploreDestination,
} from "@/data/destinos";
import { exploreContent } from "@/data/explorar-content";
import { Container } from "@/components/ui/Container";
import styles from "@/app/explorar/explore.module.css";

export function ExploreDestinationDetail({
  destination,
}: {
  destination: ExploreDestination;
}) {
  const { language } = useLanguage();
  const municipality = exploreMunicipalities.find(
    (item) => item.id === destination.municipio,
  );
  const category = exploreCategories.find(
    (item) => item.id === destination.categoria,
  );
  const facts = [
    { label: exploreContent.accessTitle[language], value: destination.accessLabel[language] },
    { label: exploreContent.bestSeasonTitle[language], value: destination.epocaDetalhe[language] },
    { label: exploreContent.duration[language], value: destination.duration?.[language] ?? null },
    { label: exploreContent.difficulty[language], value: destination.difficulty?.[language] ?? null },
    { label: exploreContent.idealFor[language], value: destination.idealFor[language] },
  ].filter((fact): fact is { label: string; value: string } => fact.value !== null);

  return (
    <div className={styles.detailPage}>
      <Container>
        <nav
          className={styles.detailBreadcrumb}
          aria-label={exploreContent.breadcrumbLabel[language]}
        >
          <Link href="/explorar">
            <ArrowLeft size={15} aria-hidden="true" />
            {exploreContent.backToExplore[language]}
          </Link>
        </nav>
        <section className={styles.detailContent} aria-labelledby="destination-detail-title">
          <div className={styles.detailImage}>
            <Image
              src={destination.image}
              alt={destination.imageAlt[language]}
              fill
              sizes="(min-width: 984px) 820px, calc(100vw - 80px)"
              className={styles.destinationImageElement}
              quality={90}
            />
          </div>
          <div className={styles.destinationMeta}>
            <strong>{municipality?.label[language]}</strong>
            <span aria-hidden="true">·</span>
            <span>{category?.label[language]}</span>
          </div>
          <h1 id="destination-detail-title">{destination.title[language]}</h1>
          <p>{destination.description[language]}</p>
          {facts.length > 0 && (
            <dl className={styles.detailFacts}>
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className={styles.destinationTags} aria-label={exploreContent.tagsLabel[language]}>
            {destination.tags.map((tag) => (
              <span key={tag[language]}>{tag[language]}</span>
            ))}
          </div>
          <Link className={styles.planVisitButton} href="/#contato">
            {exploreContent.planVisit[language]}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </Container>
    </div>
  );
}
