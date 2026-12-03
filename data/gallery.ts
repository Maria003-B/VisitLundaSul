import type { GalleryItem } from "@/types/content";

export const gallery: GalleryItem[] = [
  {
    id: "fogo",
    title: { PT: "Dança e celebração", EN: "Dance and celebration" },
    category: { PT: "Cultura", EN: "Culture" },
    image: "/home/fogo.jpg",
    alt: { PT: "Dançarinos numa actuação cultural com fogo", EN: "Dancers performing with fire" },
    focal: "50% 10%",
  },
  {
    id: "uhenha",
    title: { PT: "Uhenha", EN: "Uhenha" },
    category: { PT: "Território", EN: "The region" },
    image: "/home/uhenha.jpg",
    alt: { PT: "Espaço ajardinado de Uhenha", EN: "Landscaped grounds at Uhenha" },
    focal: "35% 70%",
  },
  {
    id: "pensador1",
    title: { PT: "O Pensador", EN: "The Thinker" },
    category: { PT: "Escultura", EN: "Sculpture" },
    image: "/home/pensador1.avif",
    alt: { PT: "Escultura conhecida como O Pensador", EN: "Sculpture known as The Thinker" },
    focal: "50% 50%",
  },
  {
    id: "moana-1",
    title: { PT: "Máscara Mwana Pwo", EN: "Mwana Pwo mask" },
    category: { PT: "Cultura", EN: "Culture" },
    image: "/images/cultura/moana-1.jpg",
    alt: {
      PT: "Máscara Cokwe Mwana Pwo, escultura tradicional da Lunda Sul",
      EN: "Cokwe Mwana Pwo mask, traditional sculpture from Lunda Sul",
    },
    focal: "50% 50%",
  },
];
