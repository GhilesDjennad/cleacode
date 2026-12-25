import type { ReactNode } from "react";
import type { Metadata } from "next";
import { FooterFord } from "@/components/ford/FooterFord";
import { HeaderFord } from "@/components/ford/HeaderFord";
import { OuvertureCommandeProvider } from "@/components/ford/OuvertureCommandeFord";
import { PanneauCommandeFord } from "@/components/ford/PanneauCommandeFord";
import { FermetureProvider } from "@/components/layout/FermetureProvider";
import { lireFermeture } from "@/lib/annonce/lireAnnonce";
import { CartFordProvider } from "@/lib/ford/CartFordContext";

// Un espace réservé aux comptes professionnels : rien à indexer
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function CatalogueFordLayout({
  children,
}: {
  children: ReactNode;
}) {
  const fermeture = await lireFermeture();

  return (
    <CartFordProvider>
      <OuvertureCommandeProvider>
        <FermetureProvider fermeture={fermeture}>
          <div className="flex min-h-screen flex-col">
            <HeaderFord />
            <div className="flex flex-1 flex-col">{children}</div>
            <FooterFord />
          </div>
        </FermetureProvider>
        {/* Un seul panneau pour tout l'espace : l'en-tête et la fiche l'ouvrent */}
        <PanneauCommandeFord />
      </OuvertureCommandeProvider>
    </CartFordProvider>
  );
}
