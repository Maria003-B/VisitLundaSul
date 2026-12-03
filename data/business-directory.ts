import { businesses } from "@/data/businesses";
import type { LocalizedText, SourceReference } from "@/types/content";

export type BusinessSectorId =
  | "tourism"
  | "agriculture"
  | "mining"
  | "logistics"
  | "culture"
  | "support";

export type BusinessDirectoryItem = {
  id: string;
  name: LocalizedText;
  sectorId: BusinessSectorId;
  municipality: string;
  description: LocalizedText;
  productsAndServices?: LocalizedText;
  phone?: string;
  email?: string;
  website?: string;
  image?: string | null;
  isDemonstration: boolean;
  localProduction: "confirmed" | "pending";
  source: SourceReference | null;
};

export const businessDirectorySectors: {
  id: BusinessSectorId;
  title: LocalizedText;
}[] = [
  { id: "tourism", title: { PT: "Turismo e hotelaria", EN: "Tourism and hospitality" } },
  { id: "agriculture", title: { PT: "Agricultura e agroindústria", EN: "Agriculture and agro-industry" } },
  { id: "mining", title: { PT: "Mineração e recursos", EN: "Mining and resources" } },
  { id: "logistics", title: { PT: "Logística e transporte", EN: "Logistics and transport" } },
  { id: "culture", title: { PT: "Cultura e artesanato", EN: "Culture and crafts" } },
  { id: "support", title: { PT: "Instituições de apoio", EN: "Support institutions" } },
];

const existingDirectoryItems: BusinessDirectoryItem[] = businesses.map((business) => ({
  id: business.id,
  name: business.name,
  sectorId: business.id === "aipex-lunda-sul"
    ? "support"
    : business.id === "sociedade-mineira-luele" || business.id === "sociedade-mineira-catoca"
      ? "mining"
      : "logistics",
  municipality: business.municipality,
  description: business.description,
  image: business.id === "aipex-lunda-sul" || business.id === "sociedade-mineira-catoca"
    ? business.image
    : null,
  isDemonstration: false,
  localProduction: "pending",
  source: business.id === "aipex-lunda-sul"
    ? { name: "AIPEX Angola", url: "https://aipex.gov.ao/" }
    : null,
}));

export const businessDirectoryItems = existingDirectoryItems;

