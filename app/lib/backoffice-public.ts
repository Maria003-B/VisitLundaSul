import "server-only";

import type { GalleryPageItem } from "@/data/gallery-page";
import {
  newsPageCategories,
  type NewsPageEvent,
  type NewsPageItem,
} from "@/data/news-page";
import {
  businessDirectorySectors,
  type BusinessDirectoryItem,
} from "@/data/business-directory";
import {
  investmentPageSectors,
  type InvestmentPageListing,
} from "@/data/investment-page";
import {
  getPublishedGallerySubmissions,
  getPublishedBackofficeContent,
  isBackofficeStorageConfigured,
} from "@/app/lib/backoffice-store";
import type { BackofficeContentKind } from "@/app/lib/backoffice-models";

const galleryCategoryMap: Record<string, GalleryPageItem["category"]> = {
  nature: "nature",
  culture: "culture",
  food: "food",
  industry: "industry",
  investment: "industry",
};

export async function getPublishedGalleryItems(): Promise<GalleryPageItem[]> {
  if (!isBackofficeStorageConfigured()) return [];
  const submissions = await getPublishedGallerySubmissions();
  return submissions.map((submission) => {
    const category = galleryCategoryMap[submission.category];
    if (!category) throw new Error("Approved gallery item has an invalid category.");
    const image = submission.has_file
      ? `/api/galeria/${encodeURIComponent(submission.id)}/media`
      : submission.external_url;

    return {
      id: `backoffice-${submission.id}`,
      category,
      image,
      coverImage: submission.cover_image,
      mediaType: submission.format,
      municipality: submission.municipality,
      approvedAt: submission.approved_at
        ? new Date(submission.approved_at).toISOString()
        : null,
      featured: submission.featured,
      title: { PT: submission.title, EN: submission.title },
      description: { PT: submission.caption, EN: submission.caption },
      alt: { PT: submission.caption, EN: submission.caption },
      ...(submission.credit
        ? { source: { name: submission.credit, url: null } }
        : {}),
    };
  });
}

export async function getPublishedContentItems(kind: BackofficeContentKind) {
  if (!isBackofficeStorageConfigured()) return [];
  return getPublishedBackofficeContent(kind);
}

function localizedText(pt: string, en: string) {
  return { PT: pt, EN: en || pt };
}

function formatPublishedDate(date: string, locale: "pt-PT" | "en-GB") {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "Africa/Luanda",
  }).format(new Date(`${date}T00:00:00Z`));
}

export async function getPublishedNewsItems(): Promise<NewsPageItem[]> {
  const entries = await getPublishedContentItems("news");
  return entries.map((entry) => {
    const category = newsPageCategories.find(
      (item) => item.id === entry.payload.category && item.id !== "all",
    )?.id;
    if (!category || category === "all" || !entry.payload.date || !entry.payload.sourceName || !entry.payload.sourceUrl) {
      throw new Error("Published news item is missing required editorial information.");
    }
    return {
      id: `backoffice-${entry.id}`,
      category,
      title: localizedText(entry.payload.titlePT, entry.payload.titleEN),
      summary: localizedText(entry.payload.summaryPT, entry.payload.summaryEN),
      dateLabel: {
        PT: formatPublishedDate(entry.payload.date, "pt-PT"),
        EN: formatPublishedDate(entry.payload.date, "en-GB"),
      },
      publishedAt: entry.payload.date,
      image: entry.payload.image,
      source: {
        name: entry.payload.sourceName,
        url: entry.payload.sourceUrl,
      },
    };
  });
}

export async function getPublishedEvents(): Promise<NewsPageEvent[]> {
  const entries = await getPublishedContentItems("event");
  return entries.map((entry) => {
    if (!entry.payload.date || !entry.payload.municipality || !entry.payload.venuePT) {
      throw new Error("Published event is missing required editorial information.");
    }
    return {
      id: `backoffice-${entry.id}`,
      category: entry.payload.category,
      municipality: entry.payload.municipality,
      date: entry.payload.date,
      title: localizedText(entry.payload.titlePT, entry.payload.titleEN),
      venue: localizedText(entry.payload.venuePT, entry.payload.venueEN),
    };
  });
}

export async function getPublishedBusinesses(): Promise<BusinessDirectoryItem[]> {
  const entries = await getPublishedContentItems("business");
  return entries.map((entry) => {
    const sector = businessDirectorySectors.find(
      (item) => item.id === entry.payload.category,
    );
    if (!sector) throw new Error("Published business has an invalid sector.");
    return {
      id: `backoffice-${entry.id}`,
      name: localizedText(entry.payload.titlePT, entry.payload.titleEN),
      sectorId: sector.id,
      municipality: entry.payload.municipality,
      description: localizedText(entry.payload.summaryPT, entry.payload.summaryEN),
      productsAndServices: localizedText(
        entry.payload.businessProductsServices,
        entry.payload.businessProductsServices,
      ),
      phone: entry.payload.businessPhone || undefined,
      email: entry.payload.businessEmail || undefined,
      website: entry.payload.businessWebsite || undefined,
      isDemonstration: false,
      localProduction: "pending",
      source: entry.payload.sourceName
        ? {
            name: entry.payload.sourceName,
            url: entry.payload.sourceUrl || null,
          }
        : null,
    };
  });
}

export async function getPublishedInvestmentListings(): Promise<InvestmentPageListing[]> {
  const entries = await getPublishedContentItems("investment");
  return entries.map((entry) => {
    const sector = investmentPageSectors.find(
      (item) => item.id === entry.payload.category,
    );
    if (!sector) throw new Error("Published investment content has an invalid sector.");
    return {
      id: `backoffice-${entry.id}`,
      sectorId: sector.id,
      title: localizedText(entry.payload.titlePT, entry.payload.titleEN),
      summary: localizedText(entry.payload.summaryPT, entry.payload.summaryEN),
    };
  });
}
