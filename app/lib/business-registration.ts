import { z } from "zod";
import { businessDirectorySectors } from "@/data/business-directory";
import { officialMunicipalityNames } from "@/data/official-municipalities";
import { isValidEmail, isValidPhone } from "@/app/lib/submissions";

function isHttpsUrl(value: string) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export const businessRegistrationSchema = z
  .object({
    companyName: z.string().trim().min(1).max(180),
    sector: z
      .string()
      .trim()
      .max(80)
      .refine(
        (value) =>
          !value || businessDirectorySectors.some((sector) => sector.id === value),
      ),
    municipality: z
      .string()
      .trim()
      .max(80)
      .refine(
        (value) =>
          !value || officialMunicipalityNames.names.some((name) => name === value),
      ),
    description: z.string().trim().min(1).max(5000),
    productsAndServices: z.string().trim().min(1).max(5000),
    phone: z.string().trim().min(1).max(32).refine(isValidPhone),
    email: z.string().trim().min(1).max(254).refine(isValidEmail),
    website: z.string().trim().max(2000).default("").refine(isHttpsUrl),
    territorialSeal: z.boolean().default(false),
  })
  .strict();

export type BusinessRegistrationInput = z.infer<
  typeof businessRegistrationSchema
>;
