import type { LocalizedText } from "@/types/content";

export type PracticalInformationIcon =
  | "access"
  | "season"
  | "transport";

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
      PT: "Combine município, categoria e acessibilidade nos filtros para encontrar destinos adequados ao seu interesse e planear o percurso.",
      EN: "Combine municipality, category and accessibility filters to find destinations that match your interests and plan your route.",
    },
  },
  {
    id: "season",
    icon: "season",
    title: { PT: "Ciclo sazonal", EN: "Seasonal cycle" },
    description: {
      PT: "O Cacimbo e a época das chuvas marcam o ciclo anual da província; confirme as condições locais antes de iniciar deslocações.",
      EN: "The dry and rainy seasons shape the province's annual cycle; check local conditions before travelling.",
    },
  },
  {
    id: "transport",
    icon: "transport",
    title: { PT: "Acessos e Deslocações", EN: "Access and Local Travel" },
    description: {
      PT: "Ligações aéreas via Aeroporto de Saurimo e estradas principais entre municípios.",
      EN: "Air connections through Saurimo Airport and main roads between municipalities.",
    },
  },
];
