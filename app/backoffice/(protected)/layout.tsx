import type { ReactNode } from "react";
import { connection } from "next/server";
import { requireBackofficeAdmin } from "@/app/lib/backoffice-auth";
import { AdminSidebar } from "./admin-sidebar";

export const instant = false;

export default async function ProtectedBackofficeLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  await requireBackofficeAdmin();
  return <AdminSidebar>{children}</AdminSidebar>;
}
