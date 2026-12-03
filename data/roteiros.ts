import type { LocalizedText } from "@/types/content";

export type ItineraryFocus = "equilibrado" | "natureza" | "cultura";
export type TripLength = 1 | 2 | 3;
export type ItineraryPeriod = "morning" | "midday" | "afternoon" | "evening";

export type ItineraryBlock = {
  period: ItineraryPeriod;
  text: LocalizedText;
};

export type ItineraryDay = {
  day: number;
  title: LocalizedText;
  blocks: ItineraryBlock[];
};

type ItineraryTheme = {
  title: LocalizedText;
  morning: LocalizedText;
  afternoon: LocalizedText;
};

const routeThemes: Record<ItineraryFocus, ItineraryTheme[]> = {
  equilibrado: [
    {
      title: { PT: "Saurimo: cidade e identidade", EN: "Saurimo: city and identity" },
      morning: {
        PT: "Explore Saurimo, capital da província.",
        EN: "Explore Saurimo, the provincial capital.",
      },
      afternoon: {
        PT: "Conheça referências culturais e patrimoniais da Lunda Sul.",
        EN: "Discover cultural and heritage references from Lunda Sul.",
      },
    },
    {
      title: { PT: "Dala: paisagem fluvial", EN: "Dala: river landscapes" },
      morning: {
        PT: "Descubra a paisagem das Quedas do Rio Txihumbue.",
        EN: "Discover the landscape of the Txihumbue River Falls.",
      },
      afternoon: {
        PT: "Reserve tempo para contemplar a paisagem natural.",
        EN: "Set aside time to enjoy the natural landscape.",
      },
    },
    {
      title: { PT: "Cultura e património", EN: "Culture and heritage" },
      morning: {
        PT: "Explore as referências culturais apresentadas no portal.",
        EN: "Explore the cultural references featured on the portal.",
      },
      afternoon: {
        PT: "Escolha os temas e lugares que mais gostaria de conhecer.",
        EN: "Choose the themes and places you would most like to discover.",
      },
    },
  ],
  natureza: [
    {
      title: { PT: "Dala: paisagem fluvial", EN: "Dala: river landscapes" },
      morning: {
        PT: "Descubra a paisagem das Quedas do Rio Txihumbue.",
        EN: "Discover the landscape of the Txihumbue River Falls.",
      },
      afternoon: {
        PT: "Reserve tempo para contemplar a paisagem natural.",
        EN: "Set aside time to enjoy the natural landscape.",
      },
    },
    {
      title: { PT: "Natureza e paisagem", EN: "Nature and landscape" },
      morning: {
        PT: "Explore as paisagens naturais apresentadas no portal.",
        EN: "Explore the natural landscapes featured on the portal.",
      },
      afternoon: {
        PT: "Dedique tempo à observação e à fotografia.",
        EN: "Set aside time for observation and photography.",
      },
    },
    {
      title: { PT: "Um dia ao ar livre", EN: "A day outdoors" },
      morning: {
        PT: "Escolha uma paisagem natural para incluir no seu roteiro.",
        EN: "Choose a natural landscape to include in your itinerary.",
      },
      afternoon: {
        PT: "Explore o destino ao seu ritmo e desfrute da paisagem.",
        EN: "Explore the destination at your own pace and enjoy the scenery.",
      },
    },
  ],
  cultura: [
    {
      title: { PT: "Cultura Cokwe e identidade", EN: "Cokwe culture and identity" },
      morning: {
        PT: "Conheça referências da cultura Cokwe apresentadas no portal.",
        EN: "Discover references to Cokwe culture featured on the portal.",
      },
      afternoon: {
        PT: "Explore temas de arte, tradição e património.",
        EN: "Explore themes of art, tradition and heritage.",
      },
    },
    {
      title: { PT: "Arte e expressões culturais", EN: "Art and cultural expression" },
      morning: {
        PT: "Descubra expressões artísticas ligadas à identidade da província.",
        EN: "Discover artistic expressions connected to the province's identity.",
      },
      afternoon: {
        PT: "Escolha uma expressão cultural para conhecer com mais detalhe.",
        EN: "Choose a cultural expression to explore in more detail.",
      },
    },
    {
      title: { PT: "Memória e património", EN: "Memory and heritage" },
      morning: {
        PT: "Explore as referências de memória e património da Lunda Sul.",
        EN: "Explore Lunda Sul's heritage and community memory references.",
      },
      afternoon: {
        PT: "Termine o roteiro com os temas que mais despertaram a sua curiosidade.",
        EN: "Round off your itinerary with the themes that most sparked your interest.",
      },
    },
  ],
};

function daysFor(focus: ItineraryFocus, count: TripLength): ItineraryDay[] {
  return routeThemes[focus].slice(0, count).map((theme, index) => ({
    day: index + 1,
    title: theme.title,
    blocks: [
      { period: "morning", text: theme.morning },
      {
        period: "midday",
        text: {
          PT: "Faça uma pausa e aproveite o ritmo da visita.",
          EN: "Take a break and enjoy the pace of your visit.",
        },
      },
      { period: "afternoon", text: theme.afternoon },
      {
        period: "evening",
        text: {
          PT: "Termine o dia ao seu ritmo.",
          EN: "End the day at your own pace.",
        },
      },
    ],
  }));
}

export const itineraries: Record<
  TripLength,
  Record<ItineraryFocus, ItineraryDay[]>
> = {
  1: {
    equilibrado: daysFor("equilibrado", 1),
    natureza: daysFor("natureza", 1),
    cultura: daysFor("cultura", 1),
  },
  2: {
    equilibrado: daysFor("equilibrado", 2),
    natureza: daysFor("natureza", 2),
    cultura: daysFor("cultura", 2),
  },
  3: {
    equilibrado: daysFor("equilibrado", 3),
    natureza: daysFor("natureza", 3),
    cultura: daysFor("cultura", 3),
  },
};
