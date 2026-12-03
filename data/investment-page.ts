import { homepageInvestments } from "@/data/home-investments";
import type { LocalizedText } from "@/types/content";

export type InvestmentSectorId =
  | "tourism"
  | "agroindustry"
  | "mining"
  | "logistics"
  | "technology";

export type InvestmentPageListing = {
  id: string;
  sectorId: InvestmentSectorId;
  title: LocalizedText;
  summary: LocalizedText;
};

export type InvestmentPageSector = {
  id: InvestmentSectorId;
  number: string;
  title: LocalizedText;
  summary: LocalizedText;
  image: string | null;
};

export const investmentPageSectors: InvestmentPageSector[] = [
  {
    id: "tourism",
    number: "01",
    title: { PT: "Turismo e hotelaria", EN: "Tourism and hospitality" },
    summary: {
      PT: "Área sectorial para iniciativas de turismo, alojamento e serviços de visitação.",
      EN: "A sector for tourism, accommodation and visitor-service initiatives.",
    },
    image: "/home/hotel.jpg",
  },
  {
    id: "agroindustry",
    number: "02",
    title: { PT: "Agricultura e agroindústria", EN: "Agriculture and agro-industry" },
    summary: {
      PT: "Área sectorial para propostas de produção e transformação agroindustrial.",
      EN: "A sector for agricultural production and processing proposals.",
    },
    image: "/home/milho1.webp",
  },
  {
    id: "mining",
    number: "03",
    title: { PT: "Recursos minerais e cadeias de valor", EN: "Mineral resources and value chains" },
    summary: {
      PT: "Área sectorial para iniciativas ligadas aos recursos minerais e serviços associados.",
      EN: "A sector for initiatives related to mineral resources and associated services.",
    },
    image: null,
  },
  {
    id: "logistics",
    number: "04",
    title: { PT: "Infra-estruturas e logística", EN: "Infrastructure and logistics" },
    summary: {
      PT: "Área sectorial para propostas de infra-estruturas, logística e transporte.",
      EN: "A sector for infrastructure, logistics and transport proposals.",
    },
    image: "/home/centralidade.jpg",
  },
  {
    id: "technology",
    number: "05",
    title: { PT: "Tecnologia e inovação", EN: "Technology and innovation" },
    summary: {
      PT: "Área sectorial para iniciativas de tecnologia, inovação e serviços digitais.",
      EN: "A sector for technology, innovation and digital-service initiatives.",
    },
    image: null,
  },
];

export const investmentPageListings: InvestmentPageListing[] = homepageInvestments.map((item) => ({
  id: item.id,
  sectorId: item.sectorId,
  title: item.title,
  summary: item.description,
}));
