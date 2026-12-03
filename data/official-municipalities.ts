import {
  homepageResearchDate,
} from "@/data/source-reference";
import type { SourceReference } from "@/types/content";

const provincialGovernment: SourceReference = {
  name: "Governo de Angola — Lunda Sul",
  url: "https://www.governo.gov.ao/provincia/lunda-sul",
};

export const officialMunicipalityNames = {
  names: [
    "Cacolo",
    "Dala",
    "Muconda",
    "Saurimo",
    "Chiluage",
    "Cassai-Sul",
    "Xassengue",
    "Alto Chicapa",
    "Sombo",
    "Muriege",
    "Luma Cassai",
    "Cazage",
    "Muangueji",
    "Cassengo",
  ],
  fonte: provincialGovernment,
  dataConsulta: homepageResearchDate,
} as const;
