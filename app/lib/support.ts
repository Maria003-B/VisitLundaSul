export const SUPPORT_WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

const SUPPORT_WHATSAPP_MESSAGE =
  "Olá, gostaria de obter informações sobre a Lunda Sul através do portal VisitLundaSul.";

export function getSupportWhatsAppUrl(message = SUPPORT_WHATSAPP_MESSAGE) {
  if (!/^244\d{7,12}$/.test(SUPPORT_WHATSAPP_NUMBER)) return null;

  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
