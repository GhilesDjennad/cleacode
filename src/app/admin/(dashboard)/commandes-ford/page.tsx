import type { Metadata } from "next";
import { BoutonActualiser } from "@/components/admin/accueil/BoutonActualiser";
import { EnTeteCommandesFord } from "@/components/admin/commandes-ford/EnTeteCommandesFord";
import { RegistreCommandesFord } from "@/components/admin/commandes-ford/RegistreCommandesFord";
import { chargerCommandesFord } from "@/lib/admin/commandesFord";

export const metadata: Metadata = {
  title: "Commandes FORD",
};

export default async function AdminCommandesFordPage() {
  const { commandes, aujourdhui } = await chargerCommandesFord();

  return (
    // Tableau ou cartes selon la largeur réelle de la page, barre latérale
    // ouverte ou non : requêtes de conteneur
    <div className="@container/commandes flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <EnTeteCommandesFord action={<BoutonActualiser />} />
      <RegistreCommandesFord commandes={commandes} aujourdhui={aujourdhui} />
    </div>
  );
}
