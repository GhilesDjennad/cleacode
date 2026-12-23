import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  AdminSidebar,
  BoutonOuvrirMenu,
} from "@/components/admin/AdminSidebar";
import { VeilleSession } from "@/components/admin/VeilleSession";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { lireCompteurs } from "@/lib/admin/compteurs";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await verifierAdmin())) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const [{ data }, compteurs, magasinCookies] = await Promise.all([
    supabase.auth.getClaims(),
    // Les pastilles ne doivent jamais empêcher d'ouvrir l'administration
    lireCompteurs().catch((erreur: unknown) => {
      console.error("Barre latérale admin – compteurs :", erreur);
      return null;
    }),
    cookies(),
  ]);
  const email = data?.claims.email ?? "";
  // Barre repliée ou dépliée comme l'admin l'a laissée : SidebarProvider garde
  // ce choix dans ce cookie. Dépliée par défaut, à la première visite.
  const barreOuverte = magasinCookies.get("sidebar_state")?.value !== "false";

  return (
    <>
      {/* Comme sur le site public : évite de tabuler à travers toute la barre */}
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        Aller au contenu principal
      </a>
      <SidebarProvider defaultOpen={barreOuverte}>
        <AdminSidebar email={email} compteurs={compteurs} />
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile : la barre latérale est repliée dans un panneau, ouvert d'ici */}
          <header className="sticky top-0 z-40 flex h-14 items-center border-b bg-card/80 px-2 backdrop-blur-md md:hidden">
            <BoutonOuvrirMenu />
            <Link
              href="/admin"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <Image
                src="/images/logo_cleacode_no_background.svg"
                alt="Cleacode, accueil de l'administration"
                width={128}
                height={28}
                loading="eager"
              />
            </Link>
          </header>
          <main id="contenu" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
        </div>
        <Toaster />
        <VeilleSession />
      </SidebarProvider>
    </>
  );
}
