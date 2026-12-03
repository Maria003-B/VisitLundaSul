import { isValidEmail, isValidPhone } from "@/app/lib/submissions";
import { officialMunicipalityNames } from "@/data/official-municipalities";

export const investDeskNatures = [
  "tourism_general",
  "visit_plan",
  "interest",
  "meeting",
  "information",
  "partnership",
  "business_registration",
] as const;

export const investDeskSectors = [
  "tourism",
  "agroindustry",
  "mining",
  "other",
] as const;

export const investDeskStatuses = [
  "Recebido",
  "Em análise",
  "Qualificado",
  "Encaminhado (AIPEX / Tutela)",
  "Em acompanhamento",
  "Encerrado",
] as const;

export type InvestDeskNature = (typeof investDeskNatures)[number];
export type InvestDeskSector = (typeof investDeskSectors)[number];
export type InvestDeskStatus = (typeof investDeskStatuses)[number];

export function normalizeInvestDeskStatus(value: string): InvestDeskStatus {
  if (value === "Encaminhado") return "Encaminhado (AIPEX / Tutela)";
  if (value === "Concluído") return "Encerrado";
  const status = investDeskStatuses.find((candidate) => candidate === value);
  if (status) return status;
  throw new Error(`Unknown Invest Desk status: ${value}`);
}

export type InvestDeskRequestInput = {
  nature: InvestDeskNature;
  sector: InvestDeskSector;
  fullName: string;
  institution: string;
  email: string;
  phone: string;
  municipality: string;
  country: string;
  amount: string;
  description: string;
  consent: true;
};

export type InvestDeskRequestSummary = {
  reference: string;
  submittedAt: string;
  nature: InvestDeskNature;
  status: InvestDeskStatus;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<Value extends string>(
  value: unknown,
  values: readonly Value[],
): value is Value {
  return typeof value === "string" && values.some((candidate) => candidate === value);
}

function getOptionalText(value: unknown, maximum: number): string | null {
  if (value === undefined) return "";
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text.length <= maximum ? text : null;
}

export function parseInvestDeskRequest(value: unknown): InvestDeskRequestInput | null {
  if (!isRecord(value)) return null;

  const fullName = getOptionalText(value.fullName, 120);
  const institution = getOptionalText(value.institution, 120);
  const email = getOptionalText(value.email, 254);
  const phone = getOptionalText(value.phone, 32);
  const municipality = getOptionalText(value.municipality, 80);
  const country = getOptionalText(value.country, 100);
  const amount = getOptionalText(value.amount, 120);
  const description = getOptionalText(value.description, 4500);
  const website = getOptionalText(value.website, 200);

  if (
    !isOneOf(value.nature, investDeskNatures) ||
    !isOneOf(value.sector, investDeskSectors) ||
    fullName === null ||
    !fullName ||
    institution === null ||
    email === null ||
    !isValidEmail(email) ||
    phone === null ||
    !isValidPhone(phone) ||
    municipality === null ||
    !officialMunicipalityNames.names.some((name) => name === municipality) ||
    country === null ||
    amount === null ||
    description === null ||
    description.length < 10 ||
    value.consent !== true ||
    website === null ||
    website !== ""
  ) {
    return null;
  }

  return {
    nature: value.nature,
    sector: value.sector,
    fullName,
    institution,
    email,
    phone,
    municipality,
    country,
    amount,
    description,
    consent: true,
  };
}

export function isInvestDeskReference(value: string) {
  const match = /^VLS-INV-(\d{4})-(\d{4})$/.exec(value);
  return Boolean(
    match &&
      Number(match[1]) >= 2000 &&
      Number(match[1]) <= 9999 &&
      Number(match[2]) >= 1,
  );
}
