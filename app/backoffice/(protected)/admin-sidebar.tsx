"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileImage,
  FileText,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import styles from "../backoffice.module.css";

const links = [
  { href: "/backoffice/painel", label: "Painel", icon: LayoutDashboard },
  { href: "/backoffice/pedidos-invest-desk", label: "Pedidos Invest Desk", icon: ClipboardList },
  { href: "/backoffice/galeria", label: "Galeria", icon: FileImage },
  { href: "/backoffice/noticias-agenda", label: "Notícias e Agenda", icon: CalendarDays },
  { href: "/backoffice/conteudos", label: "Conteúdos", icon: FileText },
];

export function AdminSidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={styles.adminArea}>
      <div className={styles.adminFrame}>
        <div className={styles.mobileNavTop}>
          <strong>Backoffice</strong>
          <button
            className={styles.menuToggle}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="backoffice-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "Fechar menu" : "Menu"}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
        <aside
          id="backoffice-navigation"
          className={`${styles.sidebar}${menuOpen ? ` ${styles.sidebarOpen}` : ""}`}
        >
          <p className={styles.sidebarTitle}>Gestão VisitLundaSul</p>
          <nav aria-label="Navegação do Backoffice">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  className={`${styles.navLink}${active ? ` ${styles.navLinkActive}` : ""}`}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon size={17} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>
          <button
            className={styles.signOutButton}
            type="button"
            onClick={() => void signOut({ callbackUrl: "/backoffice" })}
          >
            <LogOut size={17} aria-hidden="true" />
            Sair
          </button>
        </aside>
        <section className={styles.adminMain}>{children}</section>
      </div>
    </div>
  );
}
