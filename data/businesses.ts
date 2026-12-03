import type { LocalBusiness } from "@/types/content";

export const businesses: LocalBusiness[] = [
  {
    id: "aipex-lunda-sul",
    name: { PT: "AIPEX - Pólo Lunda Sul", EN: "AIPEX - Lunda Sul Office" },
    category: { PT: "Comércio e serviços", EN: "Trade and services" },
    municipality: "Saurimo",
    description: {
      PT: "Agência estatal de apoio ao investimento e promoção das exportações.",
      EN: "State agency supporting investment and export promotion.",
    },
    image: "/home/aipex.jpg",
    coordinates: [-9.6608, 20.3933],
  },
  {
    id: "sociedade-mineira-luele",
    name: { PT: "Sociedade Mineira do Luele", EN: "Luele Mining Company" },
    category: { PT: "Mineração e recursos", EN: "Mining and resources" },
    municipality: "Saurimo",
    description: {
      PT: "Sociedade mineira ligada à exploração e transformação de diamantes.",
      EN: "Mining company engaged in diamond exploration and processing.",
    },
    image: "/home/luele.jpg",
    coordinates: [-9.64, 20.42],
  },
  {
    id: "sociedade-mineira-catoca",
    name: { PT: "Sociedade Mineira de Catoca", EN: "Catoca Mining Company" },
    category: { PT: "Mineração e recursos", EN: "Mining and resources" },
    municipality: "Saurimo",
    description: {
      PT: "Empresa de extracção de diamantes com actividade na província.",
      EN: "Diamond mining company with operations in the province.",
    },
    image: "/home/catoca.jpg",
    coordinates: [-9.7, 20.35],
  },
];
