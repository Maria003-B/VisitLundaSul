import type { Municipality } from "@/types/content";

export const municipalities: Municipality[] = [
  {
    id: "saurimo",
    name: "Saurimo",
    area: "23 327",
    population: 221538,
    populationYear: 2024,
    description: {
      PT: "Capital provincial e principal centro de serviços, comércio e acolhimento.",
      EN: "The provincial capital and its main centre for services, commerce and hospitality.",
    },
    coordinates: [-9.6589303, 20.3981118],
    image: "/home/centralidade.jpg",
  },
  {
    id: "dala",
    name: "Dala",
    area: "14 732",
    population: 40960,
    populationYear: 2024,
    description: {
      PT: "Território de paisagens fluviais e oportunidades para turismo de natureza.",
      EN: "A region of river landscapes and opportunities for nature tourism.",
    },
    coordinates: [-11.033333, 20.2],
    image: "/home/RIO.jpg",
  },
  {
    id: "cacolo",
    name: "Cacolo",
    area: "16 278",
    population: 38153,
    populationYear: 2024,
    description: {
      PT: "Comunidades, cultura e potencial para uma agricultura diversificada.",
      EN: "Communities, culture and potential for diverse agriculture.",
    },
    coordinates: [-10.1436862, 19.2660075],
    image: "/home/campo.jpg",
  },
  {
    id: "muconda",
    name: "Muconda",
    area: "23 300",
    population: 28892,
    populationYear: 2024,
    description: {
      PT: "Município de grande extensão, com recursos naturais e produção local.",
      EN: "A large municipality with natural resources and local production.",
    },
    coordinates: [-10.592362, 21.318045],
    image: "/home/chiumbe-rio.jpg",
  },
];
