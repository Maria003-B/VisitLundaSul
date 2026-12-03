import type { LocalizedText } from "@/types/content";
import { homepageResearchDate } from "@/data/source-reference";
import type { SourceReference } from "@/types/content";

const provincialGovernment: SourceReference = {
  name: "Governo de Angola — Lunda Sul",
  url: "https://www.governo.gov.ao/provincia/lunda-sul",
};

export type VisitorInformation = {
  id: string;
  icon: "climate" | "language" | "costs";
  title: LocalizedText;
  sections: {
    title: LocalizedText;
    description: LocalizedText;
  }[];
  fonte?: SourceReference;
  dataConsulta?: string;
};

export const visitorInformation: VisitorInformation[] = [
  {
    id: "climate",
    icon: "climate",
    title: { PT: "Clima e Bagagem", EN: "Climate and What to Pack" },
    sections: [
      {
        title: { PT: "Época das chuvas (novembro a abril)", EN: "Rainy season (November to April)" },
        description: {
          PT: "A estação chuvosa caracteriza-se por temperaturas amenas a quentes e aguaceiros frequentes. Recomenda-se vestuário leve, capa de chuva ou guarda-chuva e calçado fechado resistente à água e à lama, especialmente para visitas a zonas naturais, como as Quedas do Rio Chiumbe.",
          EN: "The rainy season brings mild to warm temperatures and frequent showers. Pack light clothing, a raincoat or umbrella, and closed footwear that can handle water and mud, especially when visiting natural areas such as the Chiumbe River Falls.",
        },
      },
      {
        title: { PT: "Época seca / Cacimbo (maio a outubro)", EN: "Dry season / Cacimbo (May to October)" },
        description: {
          PT: "Os dias são geralmente ensolarados, com noites e madrugadas frescas. Leve um agasalho leve para os períodos mais frios.",
          EN: "Days are generally sunny, while nights and early mornings can be cool. Bring a light layer for the colder periods.",
        },
      },
    ],
  },
  {
    id: "local-costs",
    icon: "costs",
    title: { PT: "Custos e Gastronomia Local", EN: "Local Costs and Cuisine" },
    sections: [
      {
        title: { PT: "Custo de vida", EN: "Cost of living" },
        description: {
          PT: "Devido à presença do sector mineiro e corporativo, os preços de serviços, transporte e restauração em Saurimo podem ser semelhantes ou ligeiramente superiores aos de outras províncias do interior.",
          EN: "With a mining and corporate presence, prices for services, transport and dining in Saurimo may be similar to or slightly higher than in other inland provinces.",
        },
      },
      {
        title: { PT: "Sabores típicos", EN: "Local flavours" },
        description: {
          PT: "Descubra a gastronomia local, com funge de bombó (mandioca), carne seca, peixe do rio, kizaca (folhas de mandioca) e ananás da região.",
          EN: "Discover local cuisine, including cassava funge, dried meat, river fish, kizaca (cassava leaves) and locally grown pineapple.",
        },
      },
    ],
  },
  {
    id: "language",
    icon: "language",
    title: { PT: "Línguas", EN: "Languages" },
    sections: [
      {
        title: { PT: "Comunicação oficial", EN: "Official communication" },
        description: {
          PT: "O português é utilizado na comunicação oficial. O portal do Governo de Angola identifica Português e Cokwe entre as línguas da província.",
          EN: "Portuguese is used for official communication. The Angolan Government portal identifies Portuguese and Cokwe among the province's languages.",
        },
      },
      {
        title: { PT: "Identidade cultural e linguística", EN: "Cultural and linguistic identity" },
        description: {
          PT: "O Cokwe tem forte presença na identidade cultural e linguística da Lunda Sul. A fonte oficial consultada não enumera outras línguas nacionais da província.",
          EN: "Cokwe has a strong presence in Lunda Sul's cultural and linguistic identity. The official source consulted does not list other national languages in the province.",
        },
      },
    ],
    fonte: provincialGovernment,
    dataConsulta: homepageResearchDate,
  },
];
