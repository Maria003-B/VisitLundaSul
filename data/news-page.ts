import type { LocalizedText, SourceReference } from "@/types/content";

export type NewsPageCategory =
  | "tourism"
  | "culture"
  | "economy"
  | "investment"
  | "official"
  | "events";

export type NewsPageItem = {
  id: string;
  category: NewsPageCategory;
  title: LocalizedText;
  summary: LocalizedText;
  dateLabel: LocalizedText;
  publishedAt?: string;
  image: string;
  source: SourceReference;
  checkedAt?: string;
};

const governmentSource: SourceReference = {
  name: "Governo de Angola — Lunda Sul",
  url: "https://www.governo.gov.ao/provincia/lunda-sul",
};

const ineSource: SourceReference = {
  name: "INE Angola — IEA 2024 · Lunda Sul",
  url: "https://www.ine.gov.ao/publicacoes/detalhes/NTg1MDY%3D",
};

const officialPortalSource: SourceReference = {
  name: "Portal Oficial do Governo de Angola",
  url: "https://governo.gov.ao/noticias/governo/lunda-sul",
};

export const newsPageItems: NewsPageItem[] = [
  {
    id: "novo-governador-lunda-sul",
    category: "official",
    title: {
      PT: "Novo governador da Lunda-Sul promete dedicação ao progresso da província",
      EN: "New Lunda Sul governor pledges commitment to provincial progress",
    },
    summary: {
      PT: "O Portal Oficial do Governo de Angola noticiou a tomada de posse e as declarações do governador Gildo Matias José.",
      EN: "The Official Portal of the Government of Angola reported on the appointment and remarks by governor Gildo Matias José.",
    },
    dateLabel: { PT: "19 de Novembro de 2025", EN: "19 November 2025" },
    publishedAt: "2025-11-19",
    image: "/home/universidade.jpeg",
    source: officialPortalSource,
    checkedAt: "2026-11-24",
  },
  {
    id: "dados-oficiais-provinciais",
    category: "official",
    title: {
      PT: "Lunda Sul: dados provinciais oficiais",
      EN: "Lunda Sul: official provincial information",
    },
    summary: {
      PT: "A página do Governo de Angola apresenta Saurimo como capital, lista 14 municípios e indica a extensão territorial da província.",
      EN: "The Government of Angola page identifies Saurimo as the capital, lists 14 municipalities and states the province's land area.",
    },
    dateLabel: {
      PT: "Fonte consultada · 24/11/2026",
      EN: "Source checked · 24 Nov 2026",
    },
    image: "/home/pavilhao.jpg",
    source: governmentSource,
    checkedAt: "2026-11-24",
  },
  {
    id: "estimativa-populacional-2024",
    category: "economy",
    title: {
      PT: "INE: estimativa populacional da Lunda Sul em 2024",
      EN: "INE: Lunda Sul population estimate for 2024",
    },
    summary: {
      PT: "A estimativa do Inquérito sobre o Emprego em Angola para 2024 é de 733 454 habitantes.",
      EN: "Angola's Employment Survey estimated the provincial population at 733,454 in 2024.",
    },
    dateLabel: {
      PT: "Estimativa de 2024 · fonte consultada 24/11/2026",
      EN: "2024 estimate · source checked 24 Nov 2026",
    },
    image: "/home/campo.jpg",
    source: ineSource,
    checkedAt: "2026-11-24",
  },
  {
    id: "linguas-provincia-lunda-sul",
    category: "culture",
    title: {
      PT: "Línguas identificadas na Lunda Sul",
      EN: "Languages identified in Lunda Sul",
    },
    summary: {
      PT: "O portal provincial identifica Português e Cokwe entre as línguas da província.",
      EN: "The provincial portal identifies Portuguese and Cokwe among the province's languages.",
    },
    dateLabel: {
      PT: "Fonte consultada · 24/11/2026",
      EN: "Source checked · 24 Nov 2026",
    },
    image: "/home/diamante.jpg",
    source: governmentSource,
    checkedAt: "2026-11-24",
  },
];

export const newsPageCategories: {
  id: NewsPageCategory | "all";
  label: LocalizedText;
}[] = [
  { id: "all", label: { PT: "Todas", EN: "All" } },
  { id: "tourism", label: { PT: "Turismo", EN: "Tourism" } },
  { id: "culture", label: { PT: "Cultura", EN: "Culture" } },
  { id: "economy", label: { PT: "Economia", EN: "Economy" } },
  { id: "investment", label: { PT: "Investimento", EN: "Investment" } },
  { id: "official", label: { PT: "Institucional", EN: "Institutional" } },
  { id: "events", label: { PT: "Agenda", EN: "Events" } },
];

export const newsPageNotice: LocalizedText = {
  PT: "As datas indicam a publicação ou consulta das fontes; as imagens são ilustrativas.",
  EN: "Dates refer to publication or source checks; images are illustrative.",
};

export const newsPageEventCategories: { id: string; label: LocalizedText }[] = [
  { id: "cultural", label: { PT: "Cultural", EN: "Cultural" } },
  { id: "economic", label: { PT: "Económico", EN: "Economic" } },
  { id: "tourism", label: { PT: "Turismo", EN: "Tourism" } },
  { id: "official", label: { PT: "Institucional", EN: "Institutional" } },
  { id: "sports", label: { PT: "Desportivo", EN: "Sports" } },
];

export type NewsPageEvent = {
  id: string;
  category: string;
  municipality?: string;
  date: string;
  endDate?: string;
  title: LocalizedText;
  venue?: LocalizedText;
  shortDescription?: LocalizedText;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  alt?: string;
  organizer?: LocalizedText;
  time?: string;
  status?: "Publicado" | "Published";
};

export const newsPageEvents: NewsPageEvent[] = [
  {
    id: "forum-invest-lunda-sul",
    category: "economic",
    municipality: "Saurimo",
    date: "2026-11-06",
    endDate: "2026-11-07",
    title: { PT: "Fórum Invest in Lunda-Sul", EN: "Invest in Lunda-Sul Forum" },
    venue: {
      PT: "Cine Chicapa, Saurimo, Lunda Sul",
      EN: "Cine Chicapa, Saurimo, Lunda Sul",
    },
    time: "08:00",
    shortDescription: {
      PT: "Onde o Potencial Encontra o Investimento.",
      EN: "Where Potential Meets Investment.",
    },
    image: "/home/flyer1.jpg",
    imageWidth: 495,
    imageHeight: 619,
    alt: "Cartaz do evento Fórum Invest in Lunda-Sul, 6 e 7 de Novembro de 2026, Saurimo.",
    status: "Publicado",
  },
  {
    id: "proximo-ep-gildo-matias-jose",
    category: "official",
    date: "2026-11-08",
    title: {
      PT: "Próximo EP - Gildo Matias José",
      EN: "Upcoming episode - Gildo Matias José",
    },
    venue: { PT: "TV Zimbo", EN: "TV Zimbo" },
    time: "17h30",
    shortDescription: {
      PT: "Gildo Matias José, Governador da província da Lunda Sul.",
      EN: "Gildo Matias José, Governor of Lunda Sul Province.",
    },
    image: "/home/flyer11.jpg",
    imageWidth: 1426,
    imageHeight: 1798,
    alt: "Cartaz do evento Próximo EP com Gildo Matias José, 8 de Novembro de 2026.",
    status: "Publicado",
  },
];
