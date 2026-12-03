import type { Destination } from "@/types/content";

export const destinations: Destination[] = [
  {
    id: "quedas-txihumbue",
    title: { PT: "Quedas do Rio Txihumbue", EN: "Txihumbue River Falls" },
    category: { PT: "Natureza", EN: "Nature" },
    municipality: "Dala",
    description: {
      PT: "Quedas de água e paisagens fluviais no Dala convidam ao contacto com a natureza.",
      EN: "Waterfalls and river landscapes in Dala invite visitors to experience nature.",
    },
    image: "/home/RIO.jpg",
    focal: "50% 40%",
    coordinates: [-9.48, 20.55],
  },
  {
    id: "saurimo",
    title: { PT: "Saurimo — capital provincial", EN: "Saurimo — provincial capital" },
    category: { PT: "Cidade", EN: "City" },
    municipality: "Saurimo",
    description: {
      PT: "Conheça a capital provincial e explore os seus espaços urbanos.",
      EN: "Discover the provincial capital and explore its urban spaces.",
    },
    image: "/home/centralidade.jpg",
    focal: "50% 55%",
    coordinates: [-9.6608, 20.3933],
  },
];
