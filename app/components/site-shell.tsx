import type { ReactNode } from "react";

export function SiteShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const shellClassName = ["portal-shell", className].filter(Boolean).join(" ");
  return (
    <div className={shellClassName}>
      <div className="page-shell">{children}</div>
    </div>
  );
}
