import { z } from "zod";
import type { InvestDeskStatus } from "@/app/lib/invest-desk";

export const backofficeContentKinds = [
  "news",
  "event",
  "destination",
  "business",
  "investment",
] as const;

export const backofficeContentStatuses = [
  "Rascunho",
  "Em revisão",
  "Aprovado",
  "Publicado",
  "Arquivado",
] as const;

export type BackofficeContentKind = (typeof backofficeContentKinds)[number];
export type BackofficeContentStatus =
  (typeof backofficeContentStatuses)[number];

export const backofficeContentPayloadSchema = z.object({
  titlePT: z.string().trim().min(1).max(180),
  titleEN: z.string().trim().max(180),
  summaryPT: z.string().trim().min(1).max(5000),
  summaryEN: z.string().trim().max(5000),
  category: z.string().trim().max(80),
  municipality: z.string().trim().max(80),
  image: z.string().trim().max(2000),
  date: z.string().trim().max(30),
  venuePT: z.string().trim().max(250),
  venueEN: z.string().trim().max(250),
  sourceName: z.string().trim().max(200),
  sourceUrl: z.string().trim().max(2000),
  businessProductsServices: z.string().trim().max(5000).default(""),
  businessPhone: z.string().trim().max(32).default(""),
  businessEmail: z.string().trim().max(254).default(""),
  businessWebsite: z.string().trim().max(2000).default(""),
  businessTerritorialSeal: z.boolean().default(false),
});

export type BackofficeContentPayload = z.infer<
  typeof backofficeContentPayloadSchema
>;

export type BackofficeContentEntry = {
  id: string;
  kind: BackofficeContentKind;
  status: BackofficeContentStatus;
  payload: BackofficeContentPayload;
  createdAt: string;
  updatedAt: string;
};

export type InvestDeskAdminRequest = {
  reference: string;
  submittedAt: string;
  status: InvestDeskStatus;
  nature: string;
  sector: string;
  fullName: string;
  institution: string;
  email: string;
  phone: string;
  municipality: string;
  country: string;
  amount: string;
  description: string;
};

export type GalleryAdminSubmission = {
  id: string;
  title: string;
  category: string;
  format: "photo" | "video";
  municipality: string;
  fileName: string;
  fileType: string;
  hasFile: boolean;
  externalUrl: string;
  coverBase: string;
  coverImage: string;
  caption: string;
  credit: string;
  status: "Em revisão" | "Publicado" | "Rejeitada";
  rejectionReason: string;
  featured: boolean;
  submittedAt: string;
};

export type BackofficeOverview = {
  newInvestRequests: number;
  galleryUnderReview: number;
  totalInvestRequests: number;
  recentRequests: InvestDeskAdminRequest[];
};
