import type { LocalizedText } from "@/types/content";

export type ExploreQuestion = {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
};

export const exploreFaq: ExploreQuestion[] = [
  {
    id: "destinations",
    question: {
      PT: "O que posso descobrir na Lunda Sul?",
      EN: "What can I discover in Lunda Sul?",
    },
    answer: {
      PT: "Explore os destinos, as paisagens naturais e as referências culturais apresentados no portal.",
      EN: "Explore the destinations, natural landscapes and cultural references featured on the portal.",
    },
  },
  {
    id: "filters",
    question: {
      PT: "Como encontro um destino?",
      EN: "How do I find a destination?",
    },
    answer: {
      PT: "Use os filtros por município, categoria ou acessibilidade e pesquise pelo nome ou tema.",
      EN: "Use the municipality, category or access filters, or search by name or theme.",
    },
  },
  {
    id: "itinerary",
    question: {
      PT: "Como posso planear a visita?",
      EN: "How can I plan a visit?",
    },
    answer: {
      PT: "Escolha os temas que lhe interessam e personalize um roteiro de um, dois ou três dias.",
      EN: "Choose the themes that interest you and customise a one-, two- or three-day itinerary.",
    },
  },
  {
    id: "reservations",
    question: {
      PT: "Posso fazer reservas ou pagamentos online?",
      EN: "Can I make bookings or payments online?",
    },
    answer: {
      PT: "Não. O portal não realiza reservas nem processa pagamentos.",
      EN: "No. The portal does not take bookings or process payments.",
    },
  },
];
