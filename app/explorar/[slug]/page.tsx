import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExploreDestinationDetail } from "@/components/explorar/ExploreDestinationDetail";
import { publicExploreDestinations } from "@/data/destinos";

export function generateStaticParams() {
  return publicExploreDestinations.map((destination) => ({
    slug: destination.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const destination = publicExploreDestinations.find((item) => item.slug === slug);

  return {
    title: destination
      ? `${destination.title.PT} | VisitLundaSul`
      : "Destino | VisitLundaSul",
    description: destination?.description.PT,
    openGraph: {
      title: destination
        ? `${destination.title.PT} | VisitLundaSul`
        : "Destino | VisitLundaSul",
      description: destination?.description.PT,
      siteName: "VisitLundaSul",
      locale: "pt_AO",
      type: "website",
    },
  };
}

export default async function ExploreDestinationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = publicExploreDestinations.find((item) => item.slug === slug);
  if (!destination) notFound();

  return <ExploreDestinationDetail destination={destination} />;
}
