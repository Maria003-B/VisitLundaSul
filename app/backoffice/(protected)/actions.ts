"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { officialMunicipalityNames } from "@/data/official-municipalities";
import { businessDirectorySectors } from "@/data/business-directory";
import { investmentPageSectors } from "@/data/investment-page";
import {
  backofficeContentKinds,
  backofficeContentPayloadSchema,
  backofficeContentStatuses,
} from "@/app/lib/backoffice-models";
import {
  BackofficeRecordNotFoundError,
  GalleryFeaturedLimitError,
  GalleryReviewConflictError,
  reviewGallerySubmission,
  saveBackofficeContent,
  updateInvestDeskStatus,
} from "@/app/lib/backoffice-store";
import { investDeskStatuses, isInvestDeskReference } from "@/app/lib/invest-desk";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import { isValidEmail, isValidPhone } from "@/app/lib/submissions";

const uuidSchema = z.string().uuid();
const investmentSectorIds = investmentPageSectors.map((sector) => sector.id);
const businessSectorIds = businessDirectorySectors.map((sector) => sector.id);
const officialMunicipalities = new Set<string>(officialMunicipalityNames.names);

function readFormText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function isPublicImagePath(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function isHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function validatePublishedContent(
  kind: (typeof backofficeContentKinds)[number],
  payload: z.infer<typeof backofficeContentPayloadSchema>,
) {
  if (kind === "news") {
    return (
      ["tourism", "culture", "economy", "investment", "official"].includes(payload.category) &&
      Boolean(payload.sourceName) &&
      isHttpsUrl(payload.sourceUrl) &&
      isValidDate(payload.date) &&
      isPublicImagePath(payload.image)
    );
  }
  if (kind === "event") {
    return (
      ["cultural", "economic", "tourism", "official", "sports"].includes(payload.category) &&
      officialMunicipalities.has(payload.municipality) &&
      isValidDate(payload.date) &&
      Boolean(payload.venuePT)
    );
  }
  if (kind === "destination") {
    return (
      ["nature", "culture", "food", "industry"].includes(payload.category) &&
      officialMunicipalities.has(payload.municipality) &&
      isPublicImagePath(payload.image)
    );
  }
  if (kind === "business") {
    return (
      businessSectorIds.some((sector) => sector === payload.category) &&
      officialMunicipalities.has(payload.municipality) &&
      (!payload.businessPhone || isValidPhone(payload.businessPhone)) &&
      (!payload.businessEmail || isValidEmail(payload.businessEmail)) &&
      (!payload.businessWebsite || isHttpsUrl(payload.businessWebsite)) &&
      ((!payload.sourceName && !payload.sourceUrl) ||
        (Boolean(payload.sourceName) && isHttpsUrl(payload.sourceUrl)))
    );
  }
  return investmentSectorIds.some((sector) => sector === payload.category);
}

export async function updateInvestDeskStatusAction(formData: FormData) {
  const admin = await requireBackofficeAdmin();
  const reference = readFormText(formData, "reference");
  const statusValue = readFormText(formData, "status");
  const status = investDeskStatuses.find((candidate) => candidate === statusValue);
  if (!isInvestDeskReference(reference) || !status) {
    throw new Error("Invalid Invest Desk status update.");
  }

  try {
    await updateInvestDeskStatus(reference, status, admin.email);
  } catch (error) {
    if (error instanceof BackofficeRecordNotFoundError) {
      redirect("/backoffice/pedidos-invest-desk?erro=nao-encontrado");
    }
    throw error;
  }

  revalidatePath("/backoffice/painel");
  revalidatePath("/backoffice/pedidos-invest-desk");
  revalidatePath(`/backoffice/pedidos-invest-desk/${reference}`);
  redirect(`/backoffice/pedidos-invest-desk/${encodeURIComponent(reference)}?guardado=1`);
}

export async function reviewGallerySubmissionAction(formData: FormData) {
  const admin = await requireBackofficeAdmin();
  const id = readFormText(formData, "id");
  const action = readFormText(formData, "action");
  const reason = readFormText(formData, "reason");
  if (!uuidSchema.safeParse(id).success || reason.length > 1000) {
    throw new Error("Invalid gallery review submission.");
  }
  if (action !== "approve" && action !== "reject" && action !== "feature") {
    throw new Error("Invalid gallery review action.");
  }

  try {
    await reviewGallerySubmission(id, action, admin.email, reason);
  } catch (error) {
    if (error instanceof BackofficeRecordNotFoundError) {
      redirect("/backoffice/galeria?erro=nao-encontrada");
    }
    if (error instanceof GalleryReviewConflictError) {
      redirect("/backoffice/galeria?erro=estado-alterado");
    }
    if (error instanceof GalleryFeaturedLimitError) {
      redirect("/backoffice/galeria?erro=limite-destaques");
    }
    throw error;
  }

  revalidatePath("/backoffice/painel");
  revalidatePath("/backoffice/galeria");
  revalidatePath("/galeria");
  redirect("/backoffice/galeria?guardado=1");
}

export async function saveBackofficeContentAction(formData: FormData) {
  const admin = await requireBackofficeAdmin();
  const kindValue = readFormText(formData, "kind");
  const kind = backofficeContentKinds.find((candidate) => candidate === kindValue);
  const idValue = readFormText(formData, "id");
  const intent = readFormText(formData, "intent");
  const statusValue =
    intent === "draft"
      ? "Rascunho"
      : intent === "publish"
        ? "Publicado"
        : readFormText(formData, "status");
  const status = backofficeContentStatuses.find(
    (candidate) => candidate === statusValue,
  );
  if (!kind || !status || (idValue && !uuidSchema.safeParse(idValue).success)) {
    throw new Error("Invalid Backoffice content update.");
  }

  const payloadResult = backofficeContentPayloadSchema.safeParse({
    titlePT: readFormText(formData, "titlePT"),
    titleEN: readFormText(formData, "titleEN"),
    summaryPT: readFormText(formData, "summaryPT"),
    summaryEN: readFormText(formData, "summaryEN"),
    category: readFormText(formData, "category"),
    municipality: readFormText(formData, "municipality"),
    image: readFormText(formData, "image"),
    date: readFormText(formData, "date"),
    venuePT: readFormText(formData, "venuePT"),
    venueEN: readFormText(formData, "venueEN"),
    sourceName: readFormText(formData, "sourceName"),
    sourceUrl: readFormText(formData, "sourceUrl"),
    businessProductsServices: readFormText(formData, "businessProductsServices"),
    businessPhone: readFormText(formData, "businessPhone"),
    businessEmail: readFormText(formData, "businessEmail"),
    businessWebsite: readFormText(formData, "businessWebsite"),
    businessTerritorialSeal: formData.get("businessTerritorialSeal") === "on",
  });
  if (!payloadResult.success) {
    const editPath = idValue
      ? `/backoffice/conteudos/${encodeURIComponent(idValue)}`
      : "/backoffice/conteudos/novo";
    redirect(`${editPath}?tipo=${kind}&erro=campos`);
  }
  if (status === "Publicado" && !validatePublishedContent(kind, payloadResult.data)) {
    redirect(
      `${idValue ? `/backoffice/conteudos/${encodeURIComponent(idValue)}` : "/backoffice/conteudos/novo"}?tipo=${kind}&erro=publicacao`,
    );
  }

  let id: string;
  try {
    id = await saveBackofficeContent({
      id: idValue || undefined,
      kind,
      status,
      payload: payloadResult.data,
      actor: admin.email,
    });
  } catch (error) {
    if (error instanceof BackofficeRecordNotFoundError) {
      redirect("/backoffice/conteudos?erro=nao-encontrado");
    }
    throw error;
  }

  revalidatePath("/backoffice/conteudos");
  revalidatePath("/backoffice/noticias-agenda");
  revalidatePath("/noticias");
  revalidatePath("/explorar");
  revalidatePath("/empresas");
  revalidatePath("/investir");
  redirect(
    `/backoffice/conteudos/${encodeURIComponent(id)}?guardado=${encodeURIComponent(status)}`,
  );
}
