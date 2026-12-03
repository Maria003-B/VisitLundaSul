export function formatBackofficeDate(value: string) {
  return new Intl.DateTimeFormat("pt-PT", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Luanda",
  }).format(new Date(value));
}

export function displayValue(value: string | null | undefined) {
  return value?.trim() || "Não indicado";
}

export const investDeskNatureLabels: Record<string, string> = {
  tourism_general: "Informação sobre turismo",
  visit_plan: "Planeamento de visita",
  interest: "Manifestação de interesse",
  meeting: "Pedido de reunião",
  information: "Pedido de informação",
  partnership: "Parceria",
  business_registration: "Registo de empresa",
};
