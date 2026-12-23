"use server";

import { verifierAdmin } from "@/lib/admin/verifierAdmin";

// L'admin est-il encore connecté ? Appelée par VeilleSession.
export async function sessionAdminActive(): Promise<boolean> {
  return verifierAdmin();
}
