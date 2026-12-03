import type { LocalizedText } from "@/types/content";
import {
  homepageResearchDate,
} from "@/data/source-reference";
import type { SourceReference } from "@/types/content";
import { officialMunicipalityNames } from "@/data/official-municipalities";

const provincialGovernment: SourceReference = {
  name: "Governo de Angola — Lunda Sul",
  url: "https://www.governo.gov.ao/provincia/lunda-sul",
};

const inePopulation: SourceReference = {
  name: "INE Angola — IEA 2024 · Lunda Sul",
  url: "https://www.ine.gov.ao/publicacoes/detalhes/NTg1MDY%3D",
};

const portalInvestment: SourceReference = {
  name: "VisitLundaSul — Invest Desk",
  url: "/investir",
};

export const provincialFaq: {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
  fonte: SourceReference;
  dataConsulta: string;
}[] = [
  {
    id: "municipalities",
    question: { PT: "Quantos municípios tem a Lunda Sul?", EN: "How many municipalities are in Lunda Sul?" },
    answer: {
      PT: `A divisão administrativa da província inclui ${officialMunicipalityNames.names.length} municípios.`,
      EN: `The province's administrative division includes ${officialMunicipalityNames.names.length} municipalities.`,
    },
    fonte: provincialGovernment,
    dataConsulta: homepageResearchDate,
  },
  {
    id: "capital",
    question: { PT: "Qual é a capital provincial?", EN: "What is the provincial capital?" },
    answer: { PT: "A capital indicada pelo Governo de Angola é Saurimo.", EN: "The capital listed by the Government of Angola is Saurimo." },
    fonte: provincialGovernment,
    dataConsulta: homepageResearchDate,
  },
  {
    id: "population",
    question: { PT: "Qual é a população da província?", EN: "What is the province's population?" },
    answer: {
      PT: "O INE estimou 733 454 habitantes em 2024. Trata-se de uma estimativa publicada no Inquérito sobre o Emprego, não de uma contagem actualizada para 2026.",
      EN: "INE estimated 733,454 inhabitants in 2024. This is an estimate published in the Employment Survey, not a population count updated for 2026.",
    },
    fonte: inePopulation,
    dataConsulta: homepageResearchDate,
  },
  {
    id: "investment",
    question: { PT: "Como manifestar interesse num projecto de investimento?", EN: "How can I express interest in an investment project?" },
    answer: {
      PT: "Utilize o Invest Desk para apresentar uma manifestação de interesse ou solicitar informações sobre os sectores de actividade.",
      EN: "Use the Invest Desk to express interest or request information about the province's sectors.",
    },
    fonte: portalInvestment,
    dataConsulta: homepageResearchDate,
  },
  {
    id: "cokwe-culture",
    question: { PT: "O que significa a Tchianda na cultura Cokwe?", EN: "What does Tchianda mean in Cokwe culture?" },
    answer: {
      PT: "A Tchianda é um estilo musical e uma dança de origem Lunda-Cokwe que reúne música, canto e dança, acompanhada pela ngoma. Reconhecida como Património Cultural Imaterial Nacional, é transmitida por grupos de dança, mestres, festivais e artistas.",
      EN: "Tchianda is a musical style and dance of Lunda-Cokwe origin, bringing together music, singing and dance accompanied by the ngoma. Recognised as National Intangible Cultural Heritage, it is passed on by dance groups, masters, festivals and artists.",
    },
    fonte: provincialGovernment,
    dataConsulta: homepageResearchDate,
  },
];
