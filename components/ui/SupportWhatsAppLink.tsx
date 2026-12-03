"use client";

import { MessageCircle } from "lucide-react";
import { useLanguage } from "@/app/components/language-provider";
import { getSupportWhatsAppUrl } from "@/app/lib/support";

export function SupportWhatsAppLink({ className }: { className: string }) {
  const { language } = useLanguage();
  const pt = language === "PT";
  const href = getSupportWhatsAppUrl();
  const label = pt ? "WhatsApp VisitLundaSul" : "VisitLundaSul WhatsApp";

  if (!href) return null;

  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <MessageCircle size={16} aria-hidden="true" />
      {label}
    </a>
  );
}
