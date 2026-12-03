import type { NewsItem } from "@/types/content";

const governmentSource = {
  name: "Governo de Angola — Lunda Sul",
  url: "https://www.governo.gov.ao/provincia/lunda-sul",
} as const;

const ineSource = {
  name: "INE Angola — IEA 2024 · Lunda Sul",
  url: "https://www.ine.gov.ao/publicacoes/detalhes/NTg1MDY%3D",
} as const;

export const news: NewsItem[] = [
  {
    id: "dados-provinciais-lunda-sul",
    category: { PT: "Informação institucional", EN: "Institutional information" },
    title: {
      PT: "Lunda Sul: dados provinciais oficiais",
      EN: "Lunda Sul: official provincial information",
    },
    summary: {
      PT: "A página do Governo de Angola apresenta Saurimo como capital, lista 14 municípios e indica a extensão territorial da província.",
      EN: "The Government of Angola page identifies Saurimo as the capital, lists 14 municipalities and states the province's land area.",
    },
    date: { PT: "Fonte consultada · 24/11/2026", EN: "Source checked · 24 Nov 2026" },
    image: "/home/centralidade.jpg",
    source: governmentSource,
  },
  {
    id: "estimativa-populacional-2024",
    category: { PT: "Estatística oficial", EN: "Official statistics" },
    title: {
      PT: "INE: estimativa populacional da Lunda Sul em 2024",
      EN: "INE: Lunda Sul population estimate for 2024",
    },
    summary: {
      PT: "O Inquérito sobre o Emprego em Angola estima 733 454 habitantes para a província em 2024. O valor não representa uma contagem de 2026.",
      EN: "Angola's Employment Survey estimates 733,454 inhabitants for the province in 2024. This is not a 2026 population count.",
    },
    date: { PT: "Estimativa de 2024 · fonte consultada 24/11/2026", EN: "2024 estimate · source checked 24 Nov 2026" },
    image: "/home/campo.jpg",
    source: ineSource,
  },
];
