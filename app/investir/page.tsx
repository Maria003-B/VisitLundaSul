import type { Metadata } from "next";
import { connection } from "next/server";
import { getPublishedInvestmentListings } from "@/app/lib/backoffice-public";
import InvestirPageClient from "./investment-page-client";

export const instant = false;

export const metadata: Metadata = {
  title: "Investir na Lunda Sul | VisitLundaSul",
  description:
    "Descubra sectores de interesse e oportunidades de desenvolvimento na Lunda Sul através do Invest Desk.",
};

export default async function InvestirPage() {
  await connection();
  const publishedListings = await getPublishedInvestmentListings();
  return <InvestirPageClient publishedListings={publishedListings} />;
}
