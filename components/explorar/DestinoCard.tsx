import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Plane,
  Users,
} from "lucide-react";
import type { Language } from "@/app/components/language-provider";
import {
  exploreCategories,
  exploreMunicipalities,
  type ExploreDestination,
} from "@/data/destinos";
import { exploreContent } from "@/data/explorar-content";
import { officialMunicipalityNames } from "@/data/official-municipalities";
import styles from "@/app/explorar/explore.module.css";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";

export function DestinoCard({
  destination,
  language,
}: {
  destination: ExploreDestination;
  language: Language;
}) {
  const municipality = exploreMunicipalities.find(
    (item) => item.id === destination.municipio,
  );
  const category = exploreCategories.find(
    (item) => item.id === destination.categoria,
  );
  const municipalityName = officialMunicipalityNames.names.find(
    (name) => name.toLocaleLowerCase() === destination.municipio,
  );
  const facts = [
    {
      label: exploreContent.accessTitle[language],
      value: destination.accessLabel[language],
      Icon: Plane,
    },
    {
      label: exploreContent.bestSeasonTitle[language],
      value: destination.season[language],
      Icon: CalendarDays,
    },
    {
      label: exploreContent.idealFor[language],
      value: destination.idealFor[language],
      Icon: Users,
    },
  ].filter(({ value }) => value !== null);

  return (
    <article className={`${styles.destinationCard} portfolio-card flex flex-col`}>
      <div className={styles.destinationImage}>
        <Image
          src={destination.image}
          alt={destination.imageAlt[language]}
          fill
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          className={styles.destinationCardImage}
          quality={90}
          style={{ objectPosition: destination.focal }}
        />
      </div>
      <div className={`${styles.destinationBody} flex flex-1 flex-col`}>
        <div className={styles.destinationMeta}>
          <strong>{municipality?.label[language]}</strong>
          <span aria-hidden="true">·</span>
          <span>{category?.label[language]}</span>
        </div>
        <h3 className={`${styles.destinationTitle} portfolio-card-title`}>
          {destination.title[language]}
        </h3>
        <p className={`${styles.destinationDescription} portfolio-card-description`}>
          {destination.description[language]}
        </p>
        <ul className={`${styles.destinationFacts} portfolio-card-info`}>
          {facts.map(({ label, value, Icon }) => (
            <li key={label}>
              <div className={styles.destinationFactHeading}>
                <Icon size={13} aria-hidden="true" />
                <strong>{label}:</strong>
              </div>
              <span>{value}</span>
            </li>
          ))}
        </ul>
        <div
          className={styles.destinationTags}
          aria-label={exploreContent.tagsLabel[language]}
        >
          {destination.tags.slice(0, 3).map((tag) => (
            <span key={tag[language]}>{tag[language]}</span>
          ))}
        </div>
        <footer className={`${styles.destinationFooter} portfolio-card-actions mt-auto`}>
          <Link href={`/explorar/${destination.slug}`}>
            {exploreContent.details[language]}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <InvestDeskRequestDialog
            className={styles.planVisitButton}
            initialNature="visit_plan"
            initialSector="tourism"
            municipality={municipalityName}
            initialDescription={`Pretendo planear uma visita a ${destination.title.PT}.`}
          >
            {exploreContent.planVisit[language]}
          </InvestDeskRequestDialog>
        </footer>
      </div>
    </article>
  );
}
