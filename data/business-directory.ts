import { businesses } from "@/data/businesses";
import type { LocalizedText, SourceReference } from "@/types/content";

export type BusinessSectorId =
  | "tourism"
  | "agriculture"
  | "mining"
  | "logistics"
  | "culture"
  | "support";

export type BusinessDirectoryItem = {
  id: string;
  name: LocalizedText;
  sectorId: BusinessSectorId;
  municipality: string;
  description: LocalizedText;
  productsAndServices?: LocalizedText;
  phone?: string;
  email?: string;
  website?: string;
  image?: string | null;
  isDemonstration: boolean;
  localProduction: "confirmed" | "pending";
  source: SourceReference | null;
};

export const businessDirectorySectors: {
  id: BusinessSectorId;
  title: LocalizedText;
  opportunity: LocalizedText;
}[] = [
  {
    id: "tourism",
    title: { PT: "Turismo e hotelaria", EN: "Tourism and hospitality" },
    opportunity: {
      PT: "Alojamento, restauração e experiências ligadas ao património natural e cultural da província.",
      EN: "Accommodation, dining and experiences connected to the province's natural and cultural heritage.",
    },
  },
  {
    id: "agriculture",
    title: { PT: "Agricultura e agroindústria", EN: "Agriculture and agro-industry" },
    opportunity: {
      PT: "Produção local, transformação alimentar e serviços para cadeias de abastecimento regionais.",
      EN: "Local production, food processing and services for regional supply chains.",
    },
  },
  {
    id: "mining",
    title: { PT: "Mineração e recursos", EN: "Mining and resources" },
    opportunity: {
      PT: "Parcerias, fornecimento especializado e valorização sustentável dos recursos minerais.",
      EN: "Partnerships, specialist supply and sustainable value creation from mineral resources.",
    },
  },
  {
    id: "logistics",
    title: { PT: "Logística e transporte", EN: "Logistics and transport" },
    opportunity: {
      PT: "Transporte, armazenamento e soluções para ligar produtores, empresas e mercados.",
      EN: "Transport, storage and solutions connecting producers, businesses and markets.",
    },
  },
  {
    id: "culture",
    title: { PT: "Cultura e artesanato", EN: "Culture and crafts" },
    opportunity: {
      PT: "Economia criativa, valorização do artesanato e experiências culturais locais.",
      EN: "Creative economy, craft development and local cultural experiences.",
    },
  },
  {
    id: "support",
    title: { PT: "Instituições de apoio", EN: "Support institutions" },
    opportunity: {
      PT: "Apoio ao investimento, enquadramento institucional e desenvolvimento de parcerias.",
      EN: "Investment support, institutional guidance and partnership development.",
    },
  },
];

const existingDirectoryItems: BusinessDirectoryItem[] = businesses.map((business) => ({
  id: business.id,
  name: business.name,
  sectorId: business.id === "aipex-lunda-sul"
    ? "support"
    : business.id === "sociedade-mineira-luele" || business.id === "sociedade-mineira-catoca"
      ? "mining"
      : "logistics",
  municipality: business.municipality,
  description: business.description,
  productsAndServices: business.id === "aipex-lunda-sul"
    ? {
        PT: "Apoio ao investidor, informação sobre incentivos e promoção das exportações.",
        EN: "Investor support, incentive information and export promotion.",
      }
    : {
        PT: "Exploração, transformação e serviços associados aos recursos diamantíferos.",
        EN: "Diamond resource extraction, processing and related services.",
      },
  image: business.id === "aipex-lunda-sul" || business.id === "sociedade-mineira-catoca"
    ? business.image
    : null,
  isDemonstration: false,
  localProduction: "pending",
  source: business.id === "aipex-lunda-sul"
    ? { name: "AIPEX Angola", url: "https://aipex.gov.ao/" }
    : null,
}));

export const businessDirectoryItems = existingDirectoryItems;

export const demoBusinessDirectoryItems: BusinessDirectoryItem[] = [
  {
    id: "demo-hotel-saurimo",
    name: { PT: "Unidade Hoteleira de Saurimo", EN: "Saurimo Hospitality Property" },
    sectorId: "tourism",
    municipality: "Saurimo",
    description: {
      PT: "Projecto demonstrativo de alojamento e restauração orientado para visitantes, missões empresariais e eventos na capital provincial.",
      EN: "Demonstration accommodation and dining project for visitors, business missions and events in the provincial capital.",
    },
    productsAndServices: {
      PT: "Alojamento, restauração, salas para reuniões e apoio a eventos.",
      EN: "Accommodation, dining, meeting rooms and event support.",
    },
    isDemonstration: true,
    localProduction: "pending",
    source: null,
  },
  {
    id: "demo-cooperativa-dala",
    name: { PT: "Cooperativa de Produtores da Dala", EN: "Dala Producers Cooperative" },
    sectorId: "agriculture",
    municipality: "Dala",
    description: {
      PT: "Perfil demonstrativo de produtores locais com potencial para ampliar a produção agrícola e estabelecer canais de comercialização.",
      EN: "Demonstration profile of local producers with potential to expand agricultural output and establish marketing channels.",
    },
    productsAndServices: {
      PT: "Produção agrícola, agregação de produtos e fornecimento ao mercado local.",
      EN: "Agricultural production, product aggregation and supply to the local market.",
    },
    isDemonstration: true,
    localProduction: "pending",
    source: null,
  },
  {
    id: "demo-transformacao-cacolo",
    name: { PT: "Unidade de Transformação de Cacolo", EN: "Cacolo Processing Unit" },
    sectorId: "agriculture",
    municipality: "Cacolo",
    description: {
      PT: "Perfil demonstrativo de uma iniciativa de transformação agroalimentar que aproxima a produção rural dos mercados da província.",
      EN: "Demonstration profile of an agro-food processing initiative bringing rural production closer to provincial markets.",
    },
    productsAndServices: {
      PT: "Processamento e conservação de produtos agrícolas e apoio à cadeia de abastecimento.",
      EN: "Processing and preservation of agricultural products and supply-chain support.",
    },
    isDemonstration: true,
    localProduction: "pending",
    source: null,
  },
  {
    id: "demo-produtores-muconda",
    name: { PT: "Associação de Produtores de Muconda", EN: "Muconda Producers Association" },
    sectorId: "agriculture",
    municipality: "Muconda",
    description: {
      PT: "Perfil demonstrativo de produtores rurais com oportunidades de organização, acesso a insumos e ligação a compradores regionais.",
      EN: "Demonstration profile of rural producers with opportunities in organisation, input access and links to regional buyers.",
    },
    productsAndServices: {
      PT: "Produção rural, coordenação de fornecimento e ligação a mercados.",
      EN: "Rural production, supply coordination and market access.",
    },
    isDemonstration: true,
    localProduction: "pending",
    source: null,
  },
];

