import type { LocalizedText, SourceReference } from "@/types/content";

export type GalleryPageCategory = "nature" | "culture" | "food" | "industry";

export type GalleryPageItem = {
  id: string;
  category: GalleryPageCategory;
  image: string;
  coverImage?: string;
  mediaType?: "photo" | "video";
  municipality?: string;
  approvedAt?: string | null;
  featured?: boolean;
  title: LocalizedText;
  description: LocalizedText;
  alt: LocalizedText;
  source?: SourceReference;
};

export const galleryPageCategories: {
  id: GalleryPageCategory | "all";
  label: LocalizedText;
}[] = [
  { id: "all", label: { PT: "Todas", EN: "All" } },
  { id: "nature", label: { PT: "Natureza", EN: "Nature" } },
  { id: "culture", label: { PT: "Cultura", EN: "Culture" } },
  { id: "food", label: { PT: "Gastronomia", EN: "Food" } },
  { id: "industry", label: { PT: "Vida e actividade", EN: "Life and activity" } },
];

export const galleryPageItems: GalleryPageItem[] = [
  {
    id: "quedas-txihumbue",
    category: "nature",
    image: "/home/chiumbe-rio.jpg",
    municipality: "Dala",
    title: { PT: "Quedas de água ao entardecer", EN: "Waterfalls at sunset" },
    description: {
      PT: "Ao entardecer, a água desce em vários degraus entre rochas e vegetação, numa paisagem que convida a descobrir a natureza da Lunda Sul.",
      EN: "At sunset, water cascades over several rocky ledges amid greenery, inviting visitors to discover Lunda Sul's natural landscapes.",
    },
    alt: {
      PT: "Várias quedas de água entre rochas e vegetação, iluminadas pelo sol do fim da tarde.",
      EN: "Several waterfalls among rocks and vegetation in the late-afternoon light.",
    },
  },
  {
    id: "paisagem-ribeirinha",
    category: "nature",
    image: "/home/RIO.jpg",
    municipality: "Dala",
    title: { PT: "Quedas e piscina natural", EN: "Falls and a natural pool" },
    description: {
      PT: "Vista de cima, as quedas conduzem a água por um leito rochoso até uma piscina natural, rodeada por vegetação.",
      EN: "Seen from above, the falls carry water over a rocky bed into a natural pool surrounded by vegetation.",
    },
    alt: {
      PT: "Vista elevada de quedas de água que desaguam numa piscina entre rochas e árvores.",
      EN: "Elevated view of waterfalls flowing into a pool among rocks and trees.",
    },
  },
  {
    id: "mwana-pwo-mascara",
    category: "culture",
    image: "/images/cultura/mascara1.avif",
    title: { PT: "Dança com máscara", EN: "Dance with a mask" },
    description: {
      PT: "A máscara, o traje de fibras e os adornos dão forma à figura de um dançarino numa apresentação cultural.",
      EN: "The mask, fibre costume and adornments shape a dancer's figure in a cultural performance.",
    },
    alt: {
      PT: "Dançarino com máscara de madeira, traje de fibras e adornos coloridos.",
      EN: "Dancer wearing a wooden mask, a fibre costume and colourful adornments.",
    },
  },
  {
    id: "danca-tradicional",
    category: "culture",
    image: "/home/danca1.jpg",
    municipality: "Cacolo",
    title: { PT: "Dança e celebração", EN: "Dance and celebration" },
    description: {
      PT: "No pátio, os intérpretes dançam com passos marcados e trajes ornamentados, num momento de celebração cultural.",
      EN: "In the courtyard, performers dance in decorated costumes, marking a moment of cultural celebration.",
    },
    alt: {
      PT: "Intérpretes dançam com trajes ornamentados durante uma apresentação ao ar livre.",
      EN: "Performers in decorated costumes dance during an outdoor presentation.",
    },
  },
  {
    id: "apresentacao-fogo",
    category: "culture",
    image: "/home/fogo.jpg",
    title: { PT: "Dança e fogo", EN: "Dance and fire" },
    description: {
      PT: "Um artista projecta uma chama para o alto enquanto os restantes intérpretes dançam, num espectáculo de ritmo e destreza.",
      EN: "One performer sends a flame skyward as the others dance in a display of rhythm and skill.",
    },
    alt: {
      PT: "Artista lança uma chama ao ar enquanto outros intérpretes dançam.",
      EN: "A performer sends a flame into the air as other performers dance.",
    },
  },
  {
    id: "arte-artesanato",
    category: "culture",
    image: "/home/arte.jpg",
    title: { PT: "Arte e artesanato", EN: "Art and crafts" },
    description: {
      PT: "Fibras entrançadas formam uma bolsa artesanal, acompanhada por colares de contas que acrescentam cor e detalhe.",
      EN: "Woven fibres shape a handcrafted bag, accompanied by beaded necklaces that add colour and detail.",
    },
    alt: {
      PT: "Bolsa de fibras entrançadas com colares de contas coloridas.",
      EN: "Woven-fibre bag with colourful beaded necklaces.",
    },
  },
  {
    id: "pensador",
    category: "culture",
    image: "/home/pensador1.avif",
    title: { PT: "O Pensador", EN: "The Thinker" },
    description: {
      PT: "A pequena escultura de madeira mostra uma figura sentada, recolhida sobre os joelhos, num gesto de contemplação.",
      EN: "The small wooden sculpture depicts a seated figure leaning over their knees in a contemplative pose.",
    },
    alt: {
      PT: "Pequena figura de madeira sentada numa pose de contemplação.",
      EN: "Small wooden figure seated in a contemplative pose.",
    },
  },
  {
    id: "mwana-pwo-detalhe",
    category: "culture",
    image: "/images/cultura/moana-1.jpg",
    title: { PT: "Máscara de madeira e fibras", EN: "Wooden mask and fibres" },
    description: {
      PT: "O rosto esculpido, as marcas decorativas e a cabeleira de fibras destacam-se nesta peça de arte tradicional.",
      EN: "A carved face, decorative markings and a fibre headdress stand out in this work of traditional art.",
    },
    alt: {
      PT: "Máscara de madeira com marcas decorativas e cabeleira de fibras.",
      EN: "Wooden mask with decorative markings and a fibre headdress.",
    },
  },
  {
    id: "funge",
    category: "food",
    image: "/home/Funge-1.jpg",
    title: { PT: "Funge e acompanhamentos", EN: "Funge and side dishes" },
    description: {
      PT: "O funge, de textura firme e cor clara, acompanha um guisado com molho e verduras, numa combinação da mesa angolana.",
      EN: "Funge, with its firm texture and pale colour, is served with a sauced stew and greens in this Angolan meal.",
    },
    alt: {
      PT: "Funge servido com guisado, molho e verduras.",
      EN: "Funge served with stew, sauce and greens.",
    },
  },
  {
    id: "produtos-frescos",
    category: "food",
    image: "/home/comidas-tipicas-angolana.webp",
    title: { PT: "Hortícolas frescos", EN: "Fresh vegetables" },
    description: {
      PT: "Cenouras, pepinos e pimentos de várias cores compõem uma banca de mercado cheia de produtos frescos.",
      EN: "Carrots, cucumbers and peppers in several colours fill a market stall with fresh produce.",
    },
    alt: {
      PT: "Cenouras, pepinos e pimentos expostos em recipientes num mercado.",
      EN: "Carrots, cucumbers and peppers displayed in containers at a market.",
    },
  },
  {
    id: "sabores-locais",
    category: "food",
    image: "/home/kitutes.jpg",
    title: { PT: "Petiscos variados", EN: "A variety of snacks" },
    description: {
      PT: "Uma cesta reúne diferentes petiscos e preparações, numa combinação de cores e texturas que convida a conhecer a mesa angolana.",
      EN: "A basket brings together a variety of snacks and preparations, with colours and textures that invite visitors to explore Angolan cuisine.",
    },
    alt: {
      PT: "Cesta com diferentes petiscos e preparações culinárias.",
      EN: "Basket containing a variety of snacks and food preparations.",
    },
  },
  {
    id: "milho",
    category: "food",
    image: "/home/milho.avif",
    title: { PT: "Milho", EN: "Maize" },
    description: {
      PT: "Espigas de milho ainda envolvidas na palha mostram um cereal importante para a agricultura e para a alimentação em Angola.",
      EN: "Ears of maize in their husks show a cereal that is important to agriculture and food in Angola.",
    },
    alt: {
      PT: "Espigas de milho com palha, uma delas aberta para mostrar os grãos.",
      EN: "Ears of maize in their husks, one opened to reveal the kernels.",
    },
  },
  {
    id: "campo-de-girassois",
    category: "nature",
    image: "/home/gira sol.jpg",
    title: { PT: "Girassóis em flor", EN: "Sunflowers in bloom" },
    description: {
      PT: "Um girassol em plena floração destaca-se, com outras flores amarelas a colorir o campo ao fundo.",
      EN: "A sunflower in full bloom stands out against a field dotted with other yellow flowers.",
    },
    alt: {
      PT: "Girassol em primeiro plano, com outras flores amarelas desfocadas ao fundo.",
      EN: "Sunflower in the foreground with other yellow blooms blurred in the background.",
    },
  },
  {
    id: "saurimo-urbana",
    category: "industry",
    image: "/home/uhenha.jpg",
    title: { PT: "Jardim e caminhos", EN: "Garden and pathways" },
    description: {
      PT: "Caminhos, canteiros e vasos pontuam este espaço ajardinado, onde a sombra das árvores contrasta com o verde do relvado.",
      EN: "Paths, flower beds and planters shape this landscaped area, where tree shade contrasts with the green lawn.",
    },
    alt: {
      PT: "Caminhos e canteiros num jardim sombreado por árvores.",
      EN: "Paths and flower beds in a garden shaded by trees.",
    },
  },
  {
    id: "alojamento",
    category: "industry",
    image: "/home/resort.jpg",
    title: { PT: "Alojamento entre jardins", EN: "Accommodation among gardens" },
    description: {
      PT: "Pequenas unidades de alojamento distribuem-se por caminhos e jardins, num ambiente pensado para o descanso.",
      EN: "Small accommodation units are set among paths and gardens in a setting designed for relaxation.",
    },
    alt: {
      PT: "Unidades de alojamento com paredes de pedra e detalhes amarelos, rodeadas por jardins.",
      EN: "Stone accommodation units with yellow details, surrounded by gardens.",
    },
  },
  {
    id: "restauracao",
    category: "food",
    image: "/home/restaurante.jpg",
    title: { PT: "Sala de restaurante", EN: "Restaurant dining room" },
    description: {
      PT: "Mesas preparadas, janelas amplas e uma sala luminosa criam um espaço acolhedor para refeições e convívio.",
      EN: "Set tables, large windows and a bright dining room create a welcoming space for meals and conversation.",
    },
    alt: {
      PT: "Sala ampla de restaurante com mesas preparadas e janelas altas.",
      EN: "Spacious restaurant dining room with set tables and tall windows.",
    },
  },
];
