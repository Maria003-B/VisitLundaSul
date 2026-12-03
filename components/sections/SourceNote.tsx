import Link from "next/link";
import type { Language } from "@/app/components/language-provider";
import type { SourceReference } from "@/types/content";

const englishMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatConsultationDate(date: string, language: Language) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return date;
  const [, year, month, day] = match;
  const monthName = englishMonths[Number(month) - 1];
  if (!year || !month || !day || !monthName) return date;
  return language === "PT"
    ? `${day}/${month}/${year}`
    : `${day} ${monthName} ${year}`;
}

export function SourceNote({
  source,
  date,
  language,
}: {
  source: SourceReference;
  date: string;
  language: Language;
}) {
  const external = source.url?.startsWith("http") ?? false;

  return (
    <p className="home-source-note">
      {language === "PT" ? "Fonte:" : "Source:"}{" "}
      {external && source.url ? (
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer"
        >
          {source.name}
        </a>
      ) : source.url ? (
        <Link href={source.url}>{source.name}</Link>
      ) : (
        <span>{source.name}</span>
      )}
      {" · "}
      {language === "PT" ? "Consulta:" : "Accessed:"}{" "}
      <time dateTime={date}>{formatConsultationDate(date, language)}</time>
    </p>
  );
}
