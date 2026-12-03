import type { Metadata } from "next";
import { connection } from "next/server";
import { getPublishedBusinesses } from "@/app/lib/backoffice-public";
import { getBackofficeAdmin } from "@/app/lib/backoffice-auth";
import EmpresasPageClient from "./business-page-client";

export const instant = false;

export const metadata: Metadata = {
  title: "Empresas e entidades | VisitLundaSul",
  description:
    "Conheça empresas e entidades presentes na província, as suas actividades e localização.",
};

export default async function EmpresasPage() {
  await connection();
  const [publishedBusinesses, admin] = await Promise.all([
    getPublishedBusinesses(),
    getBackofficeAdmin(),
  ]);
  return (
    <EmpresasPageClient
      publishedBusinesses={publishedBusinesses}
      isAdmin={Boolean(admin)}
    />
  );
}
