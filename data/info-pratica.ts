import type { LocalizedText } from "@/types/content";

export type PracticalInformationIcon =
  | "access"
  | "season";

export type PracticalInformation = {
  id: string;
  icon: PracticalInformationIcon;
  title: LocalizedText;
  description: LocalizedText;
};

export const practicalInformation: PracticalInformation[] = [
  {
    id: "arrival",
    icon: "access",
    title: { PT: "Explore os destinos", EN: "Explore the destinations" },
    description: {
      PT: "Use os filtros para encontrar destinos por município e tema.",
      EN: "Use the filters to find destinations by municipality and theme.",
    },
  },
  {
    id: "season",
    icon: "season",
    title: { PT: "Ciclo sazonal", EN: "Seasonal cycle" },
    description: {
      PT: "O Cacimbo e a época das chuvas marcam o ciclo anual da província.",
      EN: "The dry and rainy seasons shape the province's annual cycle.",
    },
  },
];
