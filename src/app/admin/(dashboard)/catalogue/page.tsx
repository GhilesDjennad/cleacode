import type { Metadata } from "next";
import { CatalogueCles } from "@/components/admin/catalogue/CatalogueCles";
import { chargerCatalogue } from "@/lib/admin/catalogue";

export const metadata: Metadata = {
  title: "Catalogue des clés brevetées",
};

export default async function AdminCataloguePage() {
  const { cles, attestations } = await chargerCatalogue();

  return (
    // Tableau ou cartes selon la largeur réelle de la page, barre latérale
    // ouverte ou non : requêtes de conteneur
    <div className="@container/catalogue flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <CatalogueCles cles={cles} attestations={attestations} />
    </div>
  );
}
