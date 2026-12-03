import type { Metadata } from "next";
import { connection } from "next/server";
import {
  getPublishedEvents,
  getPublishedNewsItems,
} from "@/app/lib/backoffice-public";
import NoticiasPageClient from "./news-page-client";

export const instant = false;

export const metadata: Metadata = {
  title: "Notícias & Agenda | VisitLundaSul",
  description: "Acompanhe notícias, publicações oficiais e a agenda provincial.",
};

export default async function NoticiasPage() {
  await connection();
  const [publishedNews, publishedEvents] = await Promise.all([
    getPublishedNewsItems(),
    getPublishedEvents(),
  ]);
  return (
    <NoticiasPageClient
      publishedNews={publishedNews}
      publishedEvents={publishedEvents}
    />
  );
}
