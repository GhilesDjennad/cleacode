import type { Metadata } from "next";
import { BoutonActualiser } from "@/components/admin/accueil/BoutonActualiser";
import { EnTeteFactures } from "@/components/admin/factures-ford/EnTeteFactures";
import { RegistreFactures } from "@/components/admin/factures-ford/RegistreFactures";
import { chargerFacturation } from "@/lib/admin/facturesFord";

export const metadata: Metadata = {
  title: "Factures FORD",
};

export default async function AdminFacturesFordPage() {
  const { factures, aFacturer } = await chargerFacturation();

  return (
    // Tableau ou cartes selon la largeur réelle de la page, barre latérale
    // ouverte ou non : requêtes de conteneur
    <div className="@container/factures flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <EnTeteFactures action={<BoutonActualiser />} />
      <RegistreFactures factures={factures} aFacturer={aFacturer} />
    </div>
  );
}
