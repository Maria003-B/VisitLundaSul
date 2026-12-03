"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe2, LockKeyhole, Menu, X } from "lucide-react";
import { useLanguage } from "@/app/components/language-provider";
import { InvestDeskRequestDialog } from "@/components/sections/InvestDeskRequestDialog";

export function Header() {
  const pathname = usePathname();
  const { language, setLanguage } = useLanguage();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const isPortuguese = language === "PT";
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpenPath(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpenPath(null);

  return (
    <header className="site-header-global">
      <div className="home-utility-bar">
        <div className="home-container home-utility-inner">
          <nav
            className="home-utility-links"
            aria-label={isPortuguese ? "Navegação utilitária" : "Utility navigation"}
          >
            <Link href="/#mapa">{isPortuguese ? "Mapa Interactivo" : "Interactive Map"}</Link>
            <Link href="/#cultura">{isPortuguese ? "Viva a Cultura Cokwe" : "Live Cokwe Culture"}</Link>
            <InvestDeskRequestDialog
              className="home-utility-dialog-trigger"
              initialNature="visit_plan"
            >
              {isPortuguese ? "Planeie a Sua Visita" : "Plan Your Visit"}
            </InvestDeskRequestDialog>
          </nav>
          <div className="home-utility-actions">
            <Link className="home-backoffice" href="/backoffice">
              <LockKeyhole size={13} aria-hidden="true" />
              Backoffice
            </Link>
            <Globe2 size={15} aria-hidden="true" />
            <div className="home-language-switch" aria-label={isPortuguese ? "Idioma" : "Language"}>
              {(["PT", "EN"] as const).map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={language === item}
                  onClick={() => setLanguage(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="home-nav-bar">
        <div className="home-container home-nav-inner">
          <Link className="home-brand" href="/" aria-label="VisitLundaSul — início">
            <span>VisitLundaSul</span>
          </Link>

          <nav
            id="main-navigation"
            className={`home-main-nav${menuOpen ? " is-open" : ""}`}
            aria-label={isPortuguese ? "Navegação principal" : "Main navigation"}
          >
            <Link
              href="/explorar"
              onClick={closeMenu}
              aria-current={pathname.startsWith("/explorar") ? "page" : undefined}
            >
              {isPortuguese ? "Explorar" : "Explore"}
            </Link>
            <Link href="/investir" onClick={closeMenu}>{isPortuguese ? "Investir" : "Invest"}</Link>
            <Link href="/empresas" onClick={closeMenu}>{isPortuguese ? "Empresas" : "Businesses"}</Link>
            <Link href="/noticias" onClick={closeMenu}>{isPortuguese ? "Notícias & Agenda" : "News & Events"}</Link>
            <Link href="/galeria" onClick={closeMenu}>{isPortuguese ? "Galeria" : "Gallery"}</Link>
            <Link className="home-mobile-utility" href="/#mapa" onClick={closeMenu}>
              {isPortuguese ? "Mapa Interactivo" : "Interactive Map"}
            </Link>
            <Link className="home-mobile-utility" href="/#cultura" onClick={closeMenu}>
              {isPortuguese ? "Viva a Cultura Cokwe" : "Live Cokwe Culture"}
            </Link>
            <InvestDeskRequestDialog
              className="home-mobile-utility home-mobile-utility-trigger"
              initialNature="visit_plan"
              onOpen={closeMenu}
            >
              {isPortuguese ? "Planeie a Sua Visita" : "Plan Your Visit"}
            </InvestDeskRequestDialog>
            <Link className="home-mobile-utility" href="/backoffice" onClick={closeMenu}>Backoffice</Link>
            <div className="home-mobile-language">
              <Globe2 size={15} aria-hidden="true" />
              {(["PT", "EN"] as const).map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={language === item}
                  onClick={() => setLanguage(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </nav>

          <InvestDeskRequestDialog
            className="home-invest-desk"
            initialNature="interest"
          >
            Invest Desk
          </InvestDeskRequestDialog>
          <button
            className="home-menu-toggle"
            type="button"
            aria-label={menuOpen ? (isPortuguese ? "Fechar menu" : "Close menu") : (isPortuguese ? "Abrir menu" : "Open menu")}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpenPath(menuOpen ? null : pathname)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
