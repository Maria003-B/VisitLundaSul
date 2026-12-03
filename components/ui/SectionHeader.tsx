export function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="invest-section-header">
      <p className="invest-section-header-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p className="invest-section-header-description">{description}</p>
    </header>
  );
}
