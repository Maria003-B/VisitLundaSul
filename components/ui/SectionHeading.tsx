import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  action,
  light = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  action?: string;
  light?: boolean;
}) {
  return (
    <div className={`home-section-heading${light ? " is-light" : ""}`}>
      <div>
        <p className="home-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {description && <p className="home-section-description">{description}</p>}
      </div>
      {href && action && (
        <Link className="home-text-link" href={href}>
          {action} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
