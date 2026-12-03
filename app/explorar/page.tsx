import type { Metadata } from "next";
import { connection } from "next/server";
import { getPublishedContentItems } from "@/app/lib/backoffice-public";
import { ExplorePageClient } from "@/components/explorar/ExplorePageClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Explorar a Lunda Sul | VisitLundaSul",
  description:
    "Explore destinos, natureza e património da Lunda Sul. Personalize um roteiro e descubra os conteúdos apresentados no portal.",
  openGraph: {
    title: "Explorar a Lunda Sul | VisitLundaSul",
    description:
      "Explore destinos, natureza e património da Lunda Sul. Personalize um roteiro e descubra os conteúdos apresentados no portal.",
    siteName: "VisitLundaSul",
    locale: "pt_AO",
    type: "website",
  },
};

export default async function ExplorePage() {
  await connection();
  const publishedDestinations = await getPublishedContentItems("destination");
  return <ExplorePageClient publishedDestinations={publishedDestinations} />;
}
