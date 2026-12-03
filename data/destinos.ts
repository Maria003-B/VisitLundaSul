import type { LocalizedText } from "@/types/content";

export type ExploreMunicipality = "saurimo" | "dala" | "cacolo" | "muconda";
export type ExploreCategory =
  | "natureza"
  | "experiencia-urbana"
  | "cultura-patrimonio"
  | "rota-ecologica"
  | "gastronomia-artesanato";
export type ExploreAccess = "pavimentado" | "misto-4x4" | "urbano-acessivel";
export type ExploreStatus = "confirmed" | "demonstrative";

export type ExploreDestination = {
  slug: string;
  municipio: ExploreMunicipality;
  categoria: ExploreCategory;
  estado: ExploreStatus;
  title: LocalizedText;
  description: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  focal: string;
  access: ExploreAccess;
  accessLabel: LocalizedText;
  season: LocalizedText;
  epocaDetalhe: LocalizedText;
  duration: LocalizedText | null;
  difficulty: LocalizedText | null;
  idealFor: LocalizedText;
  tags: LocalizedText[];
};

export const exploreDestinations: ExploreDestination[] = [
  {
    slug: "quedas-txihumbue",
    municipio: "dala",
    categoria: "natureza",
    estado: "confirmed",
    title: {
      PT: "Quedas do Rio Txihumbue",
      EN: "Txihumbue River Falls",
    },
    description: {
      PT: "Uma das mais impressionantes maravilhas naturais do leste de Angola, onde o Rio Txihumbue se precipita em múltiplos degraus rochosos envolto em floresta.",
      EN: "One of eastern Angola's most impressive natural wonders, where the Txihumbue River cascades over multiple rocky steps surrounded by forest.",
    },
    image: "/home/RIO.jpg",
    imageAlt: {
      PT: "Paisagem fluvial das Quedas do Rio Txihumbue",
      EN: "River landscape at the Txihumbue River Falls",
    },
    focal: "50% 40%",
    access: "pavimentado",
    accessLabel: {
      PT: "Pavimentado",
      EN: "Paved",
    },
    season: {
      PT: "Maio–Setembro (Cacimbo) ou Março–Abril",
      EN: "May–September (dry season) or March–April",
    },
    epocaDetalhe: {
      PT: "Maio a Setembro (Cacimbo, céu limpo e acessos secos) ou Março a Abril (caudal máximo).",
      EN: "May to September (dry season, clear skies and dry access roads) or March to April (maximum water flow).",
    },
    duration: null,
    difficulty: null,
    idealFor: {
      PT: "Observação da natureza e fotografia",
      EN: "Nature observation and photography",
    },
    tags: [
      { PT: "Fotografia", EN: "Photography" },
      { PT: "Natureza", EN: "Nature" },
      { PT: "Observação de aves", EN: "Birdwatching" },
    ],
  },
  {
    slug: "saurimo-circuito-urbano",
    municipio: "saurimo",
    categoria: "experiencia-urbana",
    estado: "confirmed",
    title: {
      PT: "Saurimo — Circuito Urbano, Património e Mercados",
      EN: "Saurimo — Urban Circuit, Heritage and Markets",
    },
    description: {
      PT: "Vivencie a hospitalidade da capital da Lunda Sul através das suas praças arborizadas, espaços de memória cultural Cokwe, ateliês de escultura e mercados.",
      EN: "Experience the hospitality of Lunda Sul's capital through its tree-lined squares, Cokwe cultural memory spaces, sculpture studios and markets.",
    },
    image: "/home/centralidade.jpg",
    imageAlt: {
      PT: "Vista urbana de Saurimo",
      EN: "Urban view of Saurimo",
    },
    focal: "50% 55%",
    access: "urbano-acessivel",
    accessLabel: {
      PT: "Urbano acessível",
      EN: "Accessible urban",
    },
    season: {
      PT: "Todo o ano",
      EN: "Year-round",
    },
    epocaDetalhe: {
      PT: "Todo o ano (clima tropical de altitude ameno).",
      EN: "Year-round (mild tropical highland climate).",
    },
    duration: null,
    difficulty: null,
    idealFor: {
      PT: "Cultura, património e vida urbana",
      EN: "Culture, heritage and urban life",
    },
    tags: [
      { PT: "Cultura", EN: "Culture" },
      { PT: "Mercados", EN: "Markets" },
      { PT: "Família", EN: "Family" },
    ],
  },
  {
    slug: "oficinas-arte-cokwe-sona",
    municipio: "saurimo",
    categoria: "cultura-patrimonio",
    estado: "demonstrative",
    title: {
      PT: "Oficinas Vivas de Arte Cokwe e Tradição Sona",
      EN: "Living Cokwe Art Workshops and Sona Tradition",
    },
    description: {
      PT: "Imersão na escultura clássica Mwana Pwo e na arte ancestral dos desenhos na areia Sona (Lusona), Património Cultural Imaterial da Humanidade.",
      EN: "An introduction to classical Mwana Pwo sculpture and the ancestral art of Sona (Lusona) sand drawings, recognised as Intangible Cultural Heritage of Humanity.",
    },
    image: "/images/cultura/moana-1.jpg",
    imageAlt: {
      PT: "Máscara Cokwe Mwana Pwo, escultura tradicional da Lunda Sul",
      EN: "Cokwe Mwana Pwo mask, traditional sculpture from Lunda Sul",
    },
    focal: "50% 35%",
    access: "urbano-acessivel",
    accessLabel: {
      PT: "Urbano acessível",
      EN: "Accessible urban",
    },
    season: {
      PT: "Todo o ano (com agendamento)",
      EN: "Year-round (by arrangement)",
    },
    epocaDetalhe: {
      PT: "Todo o ano, mediante agendamento prévio com mestres artesãos.",
      EN: "Year-round, subject to prior arrangements with master artisans.",
    },
    duration: null,
    difficulty: null,
    idealFor: {
      PT: "Arte, cultura e património",
      EN: "Art, culture and heritage",
    },
    tags: [
      { PT: "Arte Cokwe", EN: "Cokwe art" },
      { PT: "Tradição Sona", EN: "Sona tradition" },
      { PT: "Património", EN: "Heritage" },
    ],
  },
  {
    slug: "paisagens-miombo-muconda",
    municipio: "muconda",
    categoria: "rota-ecologica",
    estado: "demonstrative",
    title: {
      PT: "Paisagens Ribeirinhas e Matas de Miombo de Muconda",
      EN: "Riverside Landscapes and Miombo Forests of Muconda",
    },
    description: {
      PT: "Percursos de contemplação ecológica pelas florestas de miombo e galerias fluviais da bacia do Rio Kasai, para turismo de natureza e observação de aves.",
      EN: "Suggested nature routes through miombo forests and river galleries in the Kasai River basin, for nature tourism and birdwatching.",
    },
    image: "/home/uhenha.jpg",
    imageAlt: {
      PT: "Jardim arborizado com um caminho de pedra, vegetação e um grande vaso de barro.",
      EN: "Tree-lined garden with a stone path, vegetation and a large clay pot.",
    },
    focal: "50% 45%",
    access: "misto-4x4",
    accessLabel: {
      PT: "Misto / 4×4 recomendado",
      EN: "Mixed / 4×4 recommended",
    },
    season: {
      PT: "Maio–Setembro (estação seca)",
      EN: "May–September (dry season)",
    },
    epocaDetalhe: {
      PT: "Maio a Setembro (estação seca para expedições fotográficas e observação de aves).",
      EN: "May to September (dry season for photography and birdwatching outings).",
    },
    duration: null,
    difficulty: null,
    idealFor: {
      PT: "Paisagem, natureza e observação de aves",
      EN: "Landscapes, nature and birdwatching",
    },
    tags: [
      { PT: "Fotografia", EN: "Photography" },
      { PT: "Miombo", EN: "Miombo" },
      { PT: "Observação de aves", EN: "Birdwatching" },
    ],
  },
  {
    slug: "mel-silvestre-cacolo",
    municipio: "cacolo",
    categoria: "gastronomia-artesanato",
    estado: "demonstrative",
    title: {
      PT: "Rota do Mel Silvestre e Sabores do Planalto de Cacolo",
      EN: "Wild Honey Route and Flavours of the Cacolo Plateau",
    },
    description: {
      PT: "Conheça as cooperativas apícolas tradicionais, o processamento artesanal da mandioca e a culinária das comunidades rurais de Cacolo.",
      EN: "Discover traditional beekeeping cooperatives, artisanal cassava processing and the cuisine of Cacolo's rural communities.",
    },
    image: "/home/resort.jpg",
    imageAlt: {
      PT: "Edifícios com telhados de colmo rodeados por jardins, sob céu nublado.",
      EN: "Buildings with thatched roofs surrounded by gardens beneath a cloudy sky.",
    },
    focal: "50% 55%",
    access: "misto-4x4",
    accessLabel: {
      PT: "Misto / 4×4 recomendado",
      EN: "Mixed / 4×4 recommended",
    },
    season: {
      PT: "Junho–Outubro (colheita do mel)",
      EN: "June–October (honey harvest)",
    },
    epocaDetalhe: {
      PT: "Junho a Outubro (época principal de colheita de mel e feiras rurais).",
      EN: "June to October (main honey harvest period and rural fairs).",
    },
    duration: null,
    difficulty: null,
    idealFor: {
      PT: "Gastronomia, produtos locais e cultura",
      EN: "Cuisine, local produce and culture",
    },
    tags: [
      { PT: "Mel", EN: "Honey" },
      { PT: "Produtos locais", EN: "Local produce" },
      { PT: "Artesanato", EN: "Crafts" },
    ],
  },
];

export const publicExploreDestinations = exploreDestinations.filter(
  (destination) => destination.estado === "confirmed",
);

export const exploreMunicipalities: {
  id: ExploreMunicipality | "todos";
  label: LocalizedText;
}[] = [
  { id: "todos", label: { PT: "Todos os Municípios", EN: "All Municipalities" } },
  { id: "saurimo", label: { PT: "Saurimo", EN: "Saurimo" } },
  { id: "dala", label: { PT: "Dala", EN: "Dala" } },
  { id: "cacolo", label: { PT: "Cacolo", EN: "Cacolo" } },
  { id: "muconda", label: { PT: "Muconda", EN: "Muconda" } },
];

export const exploreCategories: {
  id: ExploreCategory | "todas";
  label: LocalizedText;
}[] = [
  { id: "todas", label: { PT: "Todas as Categorias", EN: "All Categories" } },
  { id: "natureza", label: { PT: "Natureza", EN: "Nature" } },
  { id: "experiencia-urbana", label: { PT: "Experiência Urbana", EN: "Urban Experience" } },
  { id: "cultura-patrimonio", label: { PT: "Cultura & Património", EN: "Culture & Heritage" } },
  { id: "rota-ecologica", label: { PT: "Rota Ecológica", EN: "Ecological Route" } },
  { id: "gastronomia-artesanato", label: { PT: "Gastronomia & Artesanato", EN: "Gastronomy & Crafts" } },
];

export const exploreAccessOptions: {
  id: ExploreAccess | "qualquer";
  label: LocalizedText;
}[] = [
  { id: "qualquer", label: { PT: "Qualquer Acessibilidade", EN: "Any Accessibility" } },
  { id: "pavimentado", label: { PT: "Acesso Pavimentado", EN: "Paved Access" } },
  { id: "misto-4x4", label: { PT: "Acesso Misto / 4×4", EN: "Mixed Access / 4×4" } },
  { id: "urbano-acessivel", label: { PT: "Urbano Acessível", EN: "Accessible Urban Access" } },
];
