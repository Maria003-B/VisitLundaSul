import type { LocalizedText } from "@/types/content";

export const exploreContent = {
  breadcrumbHome: { PT: "Início", EN: "Home" },
  breadcrumbCurrent: { PT: "Explorar", EN: "Explore" },
  breadcrumbLabel: {
    PT: "Navegação estrutural",
    EN: "Breadcrumb",
  },
  eyebrow: {
    PT: "VisitLundaSul Explore · Turismo, Natureza e Património",
    EN: "VisitLundaSul Explore · Tourism, Nature and Heritage",
  },
  title: {
    PT: "Descubra paisagens, natureza e cultura na Lunda Sul.",
    EN: "Discover landscapes, nature and culture in Lunda Sul.",
  },
  introduction: {
    PT: "Explore os municípios da Lunda Sul e descubra as suas paisagens, cultura, património e características locais.",
    EN: "Explore Lunda Sul's municipalities and discover their landscapes, culture, heritage and local character.",
  },
  filtersTitle: { PT: "Filtrar destinos", EN: "Filter destinations" },
  municipalityTabsLabel: { PT: "Filtrar por município", EN: "Filter by municipality" },
  searchLabel: { PT: "Pesquisar destinos", EN: "Search destinations" },
  searchPlaceholder: { PT: "Pesquisar destinos…", EN: "Search destinations…" },
  categoryLabel: { PT: "Categoria", EN: "Category" },
  accessibilityLabel: { PT: "Acessibilidade", EN: "Accessibility" },
  accessTitle: { PT: "Acesso", EN: "Access" },
  bestSeasonTitle: { PT: "Melhor época", EN: "Best season" },
  clearFilters: { PT: "Limpar filtros", EN: "Clear filters" },
  resultsHeading: { PT: "Destinos disponíveis", EN: "Available destinations" },
  resultCount: {
    PT: "Mostrando {shown} de {total} destinos",
    EN: "Showing {shown} of {total} destinations",
  },
  noResults: {
    PT: "Nenhum destino corresponde aos filtros.",
    EN: "No destinations match these filters.",
  },
  details: { PT: "Explorar Detalhes", EN: "Explore Details" },
  planVisit: { PT: "Planear a minha visita", EN: "Plan my visit" },
  duration: { PT: "Duração sugerida", EN: "Suggested duration" },
  difficulty: { PT: "Dificuldade", EN: "Difficulty" },
  idealFor: { PT: "Ideal para", EN: "Ideal for" },
  tagsLabel: { PT: "Temas", EN: "Themes" },
  itineraryEyebrow: {
    PT: "Roteiros personalizáveis · Sugestões de visita",
    EN: "Customisable itineraries · Visit suggestions",
  },
  itineraryTitle: {
    PT: "Construa o seu roteiro de 1, 2 ou 3 dias na Lunda Sul",
    EN: "Build your 1, 2 or 3-day itinerary in Lunda Sul",
  },
  durationOptions: [
    { days: 1, label: { PT: "1 Dia", EN: "1 Day" } },
    { days: 2, label: { PT: "2 Dias", EN: "2 Days" } },
    { days: 3, label: { PT: "3 Dias", EN: "3 Days" } },
  ] as const,
  focusOptions: [
    { id: "equilibrado", label: { PT: "Equilibrado", EN: "Balanced" } },
    { id: "natureza", label: { PT: "Foco Natureza", EN: "Nature Focus" } },
    { id: "cultura", label: { PT: "Foco Cultura", EN: "Culture Focus" } },
  ] as const,
  itineraryDurationLabel: {
    PT: "Duração do roteiro",
    EN: "Itinerary duration",
  },
  itineraryFocusLabel: {
    PT: "Foco do roteiro",
    EN: "Itinerary focus",
  },
  day: { PT: "Dia", EN: "Day" },
  periods: {
    morning: { PT: "Manhã", EN: "Morning" },
    midday: { PT: "Meio-dia", EN: "Midday" },
    afternoon: { PT: "Tarde", EN: "Afternoon" },
    evening: { PT: "Noite", EN: "Evening" },
  },
  noReservations: {
    PT: "O portal não realiza reservas nem pagamentos online.",
    EN: "The portal does not process online bookings or payments.",
  },
  itinerarySupport: {
    PT: "Solicitar Apoio ao Roteiro",
    EN: "Request Itinerary Support",
  },
  practicalTitle: {
    PT: "Informação prática para planear a visita",
    EN: "Practical information for planning a visit",
  },
  faqTitle: { PT: "Perguntas frequentes", EN: "Frequently asked questions" },
  destinationNotFound: {
    PT: "Não encontrámos este destino.",
    EN: "We couldn't find this destination.",
  },
  backToExplore: { PT: "Voltar a Explorar", EN: "Back to Explore" },
} satisfies Record<string, unknown>;

export type ExploreText = LocalizedText;
