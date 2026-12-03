import "server-only";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions, isBackofficeAuthConfigured } from "@/auth";

export type BackofficeAdmin = {
  email: string;
};

export type BackofficeApiAuthorization =
  | { admin: BackofficeAdmin; status: null }
  | { admin: null; status: 401 | 403 };

export async function getBackofficeApiAuthorization(): Promise<BackofficeApiAuthorization> {
  if (!isBackofficeAuthConfigured) return { admin: null, status: 401 };
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!email) return { admin: null, status: 401 };
  if (!adminEmail || email !== adminEmail) return { admin: null, status: 403 };
  return { admin: { email }, status: null };
}

export async function getBackofficeAdmin(): Promise<BackofficeAdmin | null> {
  const authorization = await getBackofficeApiAuthorization();
  return authorization.admin;
}

export function isSameOriginMutation(request: Request) {
  const originHeader = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  const applicationUrl = process.env.NEXTAUTH_URL?.trim();

  if (!originHeader || !applicationUrl || fetchSite === "cross-site") return false;

  try {
    return new URL(originHeader).origin === new URL(applicationUrl).origin;
  } catch {
    return false;
  }
}

export async function requireBackofficeAdmin(): Promise<BackofficeAdmin> {
  const admin = await getBackofficeAdmin();
  if (admin) return admin;

  redirect(
    isBackofficeAuthConfigured
      ? "/backoffice"
      : "/backoffice?auth=unavailable",
  );
}

export async function requireBackofficeApiAdmin(): Promise<BackofficeAdmin | null> {
  return getBackofficeAdmin();
}
