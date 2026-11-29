import type { ReactNode } from "react";
import type { Metadata } from "next";
import { FooterFord } from "@/components/ford/FooterFord";
import { HeaderFord } from "@/components/ford/HeaderFord";
import { OuvertureCommandeProvider } from "@/components/ford/OuvertureCommandeFord";
import { PanneauCommandeFord } from "@/components/ford/PanneauCommandeFord";
import { CartFordProvider } from "@/lib/ford/CartFordContext";

// Un espace réservé aux comptes professionnels : rien à indexer
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function CatalogueFordLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <CartFordProvider>
      <OuvertureCommandeProvider>
        <div className="flex min-h-screen flex-col">
          <HeaderFord />
          <div className="flex flex-1 flex-col">{children}</div>
          <FooterFord />
        </div>
        {/* Un seul panneau pour tout l'espace : l'en-tête et la fiche l'ouvrent */}
        <PanneauCommandeFord />
      </OuvertureCommandeProvider>
    </CartFordProvider>
  );
}
