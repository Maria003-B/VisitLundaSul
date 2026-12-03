import type { Metadata } from "next";
import { DM_Sans, Inter, Playfair_Display } from "next/font/google";
import { LanguageProvider } from "./components/language-provider";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { InvestDeskModalProvider } from "@/components/sections/InvestDeskRequestDialog";
import "./globals.css";
import "./homepage.css";
import "leaflet/dist/leaflet.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  variable: "--font-hero-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-hero-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VisitLundaSul — Descubra. Visite. Invista.",
  description:
    "Portal de promoção turística, cultural, empresarial e de investimento da Província da Lunda Sul, Angola.",
  openGraph: {
    title: "VisitLundaSul — Descubra. Visite. Invista.",
    description:
      "Portal de promoção turística, cultural, empresarial e de investimento da Província da Lunda Sul, Angola.",
    siteName: "VisitLundaSul",
    locale: "pt_AO",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt"
      className={`${inter.variable} ${playfairDisplay.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body>
        <LanguageProvider>
          <InvestDeskModalProvider>
            <Header />
            <main className="app-main">{children}</main>
            <Footer />
          </InvestDeskModalProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}