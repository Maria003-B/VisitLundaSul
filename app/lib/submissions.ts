import { destinations } from "@/data/destinations";
import { officialMunicipalityNames } from "@/data/official-municipalities";

export const contactSubjects = [
  "tourism",
  "investment",
  "business",
  "press",
  "culture",
  "other",
] as const;

export const preferredContactMethods = ["email", "phone", "whatsapp"] as const;
export const investmentSectors = ["tourism", "agroindustry", "mining", "other"] as const;
export const newsletterInterests = ["tourism-culture", "investment", "events-agenda", "news"] as const;
export const newsletterFrequencies = ["monthly", "fortnightly"] as const;

export const gallerySubmissionCategories = [
  { value: "nature", label: "Destinos Turísticos" },
  { value: "culture", label: "Cultura e Tradições" },
  { value: "investment", label: "Oportunidades de Investimento" },
  { value: "food", label: "Gastronomia" },
  { value: "industry", label: "Vida e actividade" },
] as const;

export const gallerySubmissionCoverBases = destinations.map((destination) => ({
  value: destination.id,
  label:
    destination.id === "quedas-tchihumbue"
      ? "Txihumbue"
      : destination.title.PT,
  image: destination.image,
}));

export const gallerySubmissionFormats = ["photo", "video"] as const;

export type ContactSubject = (typeof contactSubjects)[number];
export type PreferredContactMethod = (typeof preferredContactMethods)[number];
export type InvestmentSector = (typeof investmentSectors)[number];
export type NewsletterInterest = (typeof newsletterInterests)[number];
export type NewsletterFrequency = (typeof newsletterFrequencies)[number];
export type GallerySubmissionCategory =
  (typeof gallerySubmissionCategories)[number]["value"];
export type GallerySubmissionFormat = (typeof gallerySubmissionFormats)[number];

export type ContactSubmission = {
  type: "contact";
  fullName: string;
  email: string;
  phone: string;
  institution: string;
  country: string;
  subject: ContactSubject;
  municipality: string;
  preferredContact: PreferredContactMethod;
  investmentSector: InvestmentSector | "";
  investmentCode: string;
  message: string;
  consent: true;
};

export type NewsletterSubmission = {
  type: "newsletter";
  email: string;
  name: string;
  interests: NewsletterInterest[];
  language: "PT" | "EN";
  frequency: NewsletterFrequency;
  consent: true;
};

export type GallerySubmission = {
  type: "gallery";
  title: string;
  category: GallerySubmissionCategory;
  format: GallerySubmissionFormat;
  municipality: string;
  file: {
    name: string;
    type: string;
    size: number;
    originalSize: number;
    dataUrl: string;
  } | null;
  externalUrl: string;
  coverBase: string;
  coverImage: string;
  caption: string;
  credit: string;
  publicationConsent: true;
  submittedAt: string;
  status: "Em revisão";
};

export type Submission = ContactSubmission | NewsletterSubmission | GallerySubmission;

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"] as const;
const videoMimeTypes = ["video/mp4", "video/webm"] as const;
const mediaFileExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function isContactSubject(value: unknown): value is ContactSubject {
  return (
    typeof value === "string" &&
    contactSubjects.some((subject) => subject === value)
  );
}

function isOneOf<Value extends string>(
  value: unknown,
  values: readonly Value[],
): value is Value {
  return typeof value === "string" && values.some((candidate) => candidate === value);
}

export function isValidEmail(email: string) {
  if (email.length > 254) return false;
  const [localPart, ...domainParts] = email.split("@");
  if (
    domainParts.length !== 1 ||
    !localPart ||
    localPart.length > 64 ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..") ||
    !/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(localPart)
  ) {
    return false;
  }

  const domainLabels = domainParts[0].split(".");
  return (
    domainLabels.length > 1 &&
    domainLabels[domainLabels.length - 1].length > 1 &&
    domainLabels.every(
      (label) =>
        label.length <= 63 &&
        /^[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?$/i.test(label),
    )
  );
}

export function isValidPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return (
    phone.length <= 32 &&
    /^\+?[0-9][0-9\s().-]*$/.test(phone) &&
    digits.length >= 7 &&
    digits.length <= 15
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getOptionalText(value: unknown, maxLength: number): string | null {
  if (value === undefined) return "";
  if (typeof value !== "string") return null;

  const text = value.trim();
  return text.length <= maxLength ? text : null;
}

function isEmptyHoneypot(value: unknown) {
  return value === undefined || (typeof value === "string" && value.trim() === "");
}

function hasExpectedMediaSignature(
  base64: string,
  type: string,
  decodedSize: number,
) {
  const header = atob(base64.slice(0, 160));
  const bytes = Array.from(header, (character) => character.charCodeAt(0));
  const ascii = String.fromCharCode(...bytes);
  const startsWith = (...signature: number[]) =>
    signature.every((byte, index) => bytes[index] === byte);
  const readBigEndian32 = (offset: number) =>
    bytes[offset] * 0x1000000 +
    bytes[offset + 1] * 0x10000 +
    bytes[offset + 2] * 0x100 +
    bytes[offset + 3];

  if (type === "image/jpeg") {
    return decodedSize >= 3 && startsWith(0xff, 0xd8, 0xff);
  }
  if (type === "image/png") {
    return (
      decodedSize >= 24 &&
      startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a) &&
      bytes[12] === 0x49 &&
      bytes[13] === 0x48 &&
      bytes[14] === 0x44 &&
      bytes[15] === 0x52 &&
      readBigEndian32(16) > 0 &&
      readBigEndian32(20) > 0
    );
  }
  if (type === "image/webp") {
    const riffSize =
      bytes[4] + bytes[5] * 0x100 + bytes[6] * 0x10000 + bytes[7] * 0x1000000;
    const chunkType = ascii.slice(12, 16);
    return (
      decodedSize >= 30 &&
      startsWith(0x52, 0x49, 0x46, 0x46) &&
      riffSize + 8 === decodedSize &&
      ascii.slice(8, 12) === "WEBP" &&
      ["VP8 ", "VP8L", "VP8X"].includes(chunkType)
    );
  }
  if (type === "video/mp4") {
    const firstBoxSize = readBigEndian32(0);
    return (
      decodedSize >= 16 &&
      ascii.slice(4, 8) === "ftyp" &&
      firstBoxSize >= 16 &&
      firstBoxSize <= decodedSize
    );
  }
  if (type === "video/webm") {
    return (
      decodedSize >= 16 &&
      startsWith(0x1a, 0x45, 0xdf, 0xa3) &&
      ascii.includes("webm")
    );
  }
  return false;
}

function isNewsletterInterestList(value: unknown): value is NewsletterInterest[] {
  return (
    Array.isArray(value) &&
    value.every((interest: unknown) => isOneOf(interest, newsletterInterests))
  );
}

function isInvestmentSectorOrEmpty(value: string): value is InvestmentSector | "" {
  return value === "" || isOneOf(value, investmentSectors);
}

function parseNewsletter(value: Record<string, unknown>, email: string): NewsletterSubmission | null {
  const name = getOptionalText(value.name, 120);
  const interests = value.interests ?? [];
  const language = value.language ?? "PT";
  const frequency = value.frequency ?? "monthly";

  if (
    name === null ||
    !isNewsletterInterestList(interests) ||
    new Set(interests).size !== interests.length ||
    !isOneOf(language, ["PT", "EN"] as const) ||
    !isOneOf(frequency, newsletterFrequencies)
  ) {
    return null;
  }

  return {
    type: "newsletter",
    email,
    name,
    interests,
    language,
    frequency,
    consent: true,
  };
}

function parseContact(value: Record<string, unknown>, email: string): ContactSubmission | null {
  const fullName = getOptionalText(value.fullName, 120);
  const phone = getOptionalText(value.phone, 32);
  const institution = getOptionalText(value.institution, 120);
  const country = getOptionalText(value.country, 100);
  const municipality = getOptionalText(value.municipality, 80);
  const investmentSector = getOptionalText(value.investmentSector, 32);
  const investmentCode = getOptionalText(value.investmentCode, 50);
  const subject = value.subject;
  const preferredContact = value.preferredContact ?? "email";
  const message = getOptionalText(value.message, 5000);

  if (
    fullName === null ||
    !fullName ||
    phone === null ||
    !isValidPhone(phone) ||
    institution === null ||
    country === null ||
    municipality === null ||
    investmentSector === null ||
    !isInvestmentSectorOrEmpty(investmentSector) ||
    investmentCode === null ||
    !isContactSubject(subject) ||
    !isOneOf(preferredContact, preferredContactMethods) ||
    message === null ||
    message.length < 20 ||
    (subject === "investment" && investmentSector === "")
  ) {
    return null;
  }

  return {
    type: "contact",
    fullName,
    email,
    phone,
    institution,
    country,
    subject,
    municipality,
    preferredContact,
    investmentSector,
    investmentCode,
    message,
    consent: true,
  };
}

function getHttpUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  const text = value.trim();
  if (!text) return "";

  try {
    const url = new URL(text);
    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      url.username ||
      url.password
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function getGalleryFile(
  value: unknown,
  format: GallerySubmissionFormat,
): GallerySubmission["file"] | undefined {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) return undefined;

  const type = value.type;
  const size = value.size;
  const originalSize = value.originalSize;
  const dataUrl = value.dataUrl;
  const allowedTypes = format === "photo" ? imageMimeTypes : videoMimeTypes;
  const maxSize = format === "photo" ? MAX_IMAGE_SIZE : MAX_VIDEO_SIZE;

  if (
    typeof type !== "string" ||
    !isOneOf(type, allowedTypes) ||
    typeof size !== "number" ||
    !Number.isSafeInteger(size) ||
    size <= 0 ||
    size > maxSize ||
    typeof originalSize !== "number" ||
    !Number.isSafeInteger(originalSize) ||
    originalSize <= 0 ||
    originalSize > maxSize ||
    typeof dataUrl !== "string" ||
    dataUrl.length > Math.ceil(maxSize / 3) * 4 + 128 ||
    !dataUrl.startsWith(`data:${type};base64,`)
  ) {
    return undefined;
  }

  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  if (
    !base64 ||
    base64.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(base64)
  ) {
    return undefined;
  }
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const decodedSize = (base64.length / 4) * 3 - padding;
  if (
    decodedSize !== size ||
    !hasExpectedMediaSignature(base64, type, decodedSize)
  ) {
    return undefined;
  }

  return {
    name: `${globalThis.crypto.randomUUID()}.${mediaFileExtensions[type]}`,
    type,
    size,
    originalSize,
    dataUrl,
  };
}

function parseGallery(value: Record<string, unknown>): GallerySubmission | null {
  const title = getOptionalText(value.title, 180);
  const caption = getOptionalText(value.caption, 5000);
  const credit = getOptionalText(value.credit, 200);
  const municipality = value.municipality;
  const format = value.format;
  const category = gallerySubmissionCategories.find(
    (item) => item.value === value.category,
  );
  const externalUrl = getHttpUrl(value.externalUrl);
  const coverBase = value.coverBase;
  const cover = gallerySubmissionCoverBases.find((item) => item.value === coverBase);

  if (
    title === null ||
    !title ||
    caption === null ||
    !caption ||
    credit === null ||
    typeof municipality !== "string" ||
    !officialMunicipalityNames.names.some((name) => name === municipality) ||
    !isOneOf(format, gallerySubmissionFormats) ||
    !category ||
    externalUrl === null ||
    !isRecord(value) ||
    !cover ||
    value.publicationConsent !== true
  ) {
    return null;
  }

  const file = getGalleryFile(value.file, format);
  if (file === undefined || (!file && !externalUrl)) return null;

  return {
    type: "gallery",
    title,
    category: category.value,
    format,
    municipality,
    file,
    externalUrl,
    coverBase: cover.value,
    coverImage: cover.image,
    caption,
    credit,
    publicationConsent: true,
    submittedAt: new Date().toISOString(),
    status: "Em revisão",
  };
}

export function parseSubmission(value: unknown): Submission | null {
  if (!isRecord(value)) {
    return null;
  }

  if (value.type === "gallery") return parseGallery(value);
  if (value.consent !== true || !isEmptyHoneypot(value.website)) return null;

  const email = getOptionalText(value.email, 254);
  if (email === null || !isValidEmail(email)) return null;

  if (value.type === "newsletter") return parseNewsletter(value, email);
  if (value.type === "contact") return parseContact(value, email);

  return null;
}
