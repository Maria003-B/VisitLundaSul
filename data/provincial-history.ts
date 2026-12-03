import type { LocalizedText } from "@/types/content";

export const provincialHistory = {
  introduction: {
    PT: "A identidade da Lunda Sul está ligada à memória das comunidades e às expressões culturais que fazem parte do património da província.",
    EN: "Lunda Sul's identity is connected to community memory and the cultural expressions that form part of the province's heritage.",
  },
  themes: [
    {
      id: "community-memory",
      title: { PT: "Memória comunitária", EN: "Community memory" },
      description: {
        PT: "A memória das comunidades ajuda a conhecer o território, os seus costumes e as experiências partilhadas entre gerações.",
        EN: "Community memory helps visitors discover the territory, its customs and experiences shared across generations.",
      },
    },
    {
      id: "cultural-heritage",
      title: { PT: "Património e identidade", EN: "Heritage and identity" },
      description: {
        PT: "A cultura Cokwe, a arte e as tradições são referências para conhecer a identidade cultural da Lunda Sul.",
        EN: "Cokwe culture, art and traditions are important references for discovering Lunda Sul's cultural identity.",
      },
    },
  ],
} satisfies {
  introduction: LocalizedText;
  themes: {
    id: string;
    title: LocalizedText;
    description: LocalizedText;
  }[];
};
