import type { Metadata } from "next";
import { connection } from "next/server";
import { getPublishedGalleryItems } from "@/app/lib/backoffice-public";
import { getBackofficeAdmin } from "@/app/lib/backoffice-auth";
import { isBackofficeStorageConfigured } from "@/app/lib/backoffice-store";
import GaleriaPageClient from "./gallery-page-client";

export const instant = false;

export const metadata: Metadata = {
  title: "Galeria multimédia | VisitLundaSul",
  description:
    "Descubra imagens de paisagens, cultura, gastronomia e actividade na Lunda Sul.",
};

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await connection();
  const storageConfigured = isBackofficeStorageConfigured();
  const [{ category }, approvedItems, admin] = await Promise.all([
    searchParams,
    getPublishedGalleryItems(),
    getBackofficeAdmin(),
  ]);
  return (
    <GaleriaPageClient
      approvedItems={approvedItems}
      initialCategory={category === "culture" ? "culture" : "all"}
      isAdmin={Boolean(admin)}
      isStorageConfigured={storageConfigured}
    />
  );
}
