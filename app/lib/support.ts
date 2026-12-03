export const SUPPORT_WHATSAPP_NUMBER = ""; // TODO: Replace with the official digits-only number including Angola's 244 country code.

const SUPPORT_WHATSAPP_MESSAGE =
  "Olá, gostaria de obter informações sobre a Lunda Sul através do portal VisitLundaSul.";

export function getSupportWhatsAppUrl() {
  if (!/^244\d{7,12}$/.test(SUPPORT_WHATSAPP_NUMBER)) return null;

  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_WHATSAPP_MESSAGE)}`;
}
