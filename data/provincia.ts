import type { LocalizedText } from "@/types/content";
import { homepageResearchDate } from "@/data/source-reference";
import type { SourceReference } from "@/types/content";

const provincialGovernment: SourceReference = {
  name: "Governo de Angola — Lunda Sul",
  url: "https://www.governo.gov.ao/provincia/lunda-sul",
};

const inePopulation: SourceReference = {
  name: "INE Angola — IEA 2024 · Lunda Sul",
  url: "https://www.ine.gov.ao/publicacoes/detalhes/NTg1MDY%3D",
};

export const provincialOverview = {
  introduction: {
    PT: "No leste de Angola, a Lunda Sul tem Saurimo como capital e uma identidade cultural em que a referência Cokwe ocupa um lugar importante. A província convida a conhecer as suas comunidades, paisagens e património com curiosidade e respeito. O Cokwe e o Português são as línguas da província.",
    EN: "In eastern Angola, Lunda Sul has Saurimo as its capital and a cultural identity in which the Cokwe are an important reference. The province invites visitors to discover its communities, landscapes and heritage with curiosity and respect. Cokwe and Portuguese are the languages of the province.",
  } satisfies LocalizedText,
} as const;

export const provincialStatistics = [
  {
    id: "municipalities",
    value: "14",
    label: { PT: "Municípios oficiais", EN: "Official municipalities" },
    fonte: provincialGovernment,
    dataConsulta: homepageResearchDate,
  },
  {
    id: "area",
    value: "77 636 km²",
    label: { PT: "Extensão territorial", EN: "Land area" },
    fonte: provincialGovernment,
    dataConsulta: homepageResearchDate,
  },
  {
    id: "population",
    value: "733 454",
    label: { PT: "Habitantes · estimativa 2024", EN: "Residents · 2024 estimate" },
    fonte: inePopulation,
    dataConsulta: homepageResearchDate,
  },
] as const;
