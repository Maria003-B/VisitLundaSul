import type { LocalizedText } from "@/types/content";

export type HomepageInvestment = {
  id: string;
  sectorId: "tourism" | "agroindustry" | "mining";
  sector: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
};

export const homepageInvestments: HomepageInvestment[] = [
  {
    id: "tourism",
    sectorId: "tourism",
    sector: { PT: "Turismo", EN: "Tourism" },
    title: {
      PT: "Turismo e hospitalidade",
      EN: "Tourism and hospitality",
    },
    description: {
      PT: "Explore propostas para alojamento, serviços e experiências de visitação através do Invest Desk.",
      EN: "Explore proposals for accommodation, services and visitor experiences through the Invest Desk.",
    },
  },
  {
    id: "agroindustry",
    sectorId: "agroindustry",
    sector: { PT: "Agroindústria", EN: "Agro-industry" },
    title: {
      PT: "Agroindústria e produção local",
      EN: "Agro-industry and local production",
    },
    description: {
      PT: "Apresente iniciativas de produção e transformação agroindustrial ao Invest Desk.",
      EN: "Submit agricultural production and processing initiatives to the Invest Desk.",
    },
  },
  {
    id: "mining",
    sectorId: "mining",
    sector: { PT: "Mineração", EN: "Mining" },
    title: {
      PT: "Mineração e serviços associados",
      EN: "Mining and related services",
    },
    description: {
      PT: "Apresente propostas para o sector mineiro e serviços associados ao Invest Desk.",
      EN: "Submit proposals for the mining sector and related services to the Invest Desk.",
    },
  },
];

