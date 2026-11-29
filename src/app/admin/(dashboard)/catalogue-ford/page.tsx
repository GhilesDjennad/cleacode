import type { Metadata } from "next";
import { CatalogueFord } from "@/components/admin/catalogue-ford/CatalogueFord";
import { chargerCatalogueFord } from "@/lib/admin/catalogueFord";

export const metadata: Metadata = {
  title: "Catalogue FORD",
};

export default async function AdminCatalogueFordPage() {
  const cles = await chargerCatalogueFord();

  return (
    // Tableau ou cartes selon la largeur réelle de la page, barre latérale
    // ouverte ou non : requêtes de conteneur
    <div className="@container/catalogue flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <CatalogueFord cles={cles} />
    </div>
  );
}
