import type { Metadata } from "next";
import { AnnuaireClients } from "@/components/admin/clients/AnnuaireClients";
import { chargerClients } from "@/lib/admin/clientsPro";

export const metadata: Metadata = {
  title: "Clients pro",
};

export default async function AdminClientsPage() {
  const clients = await chargerClients();

  return (
    // Tableau ou cartes selon la largeur réelle de la page, barre latérale
    // ouverte ou non : requêtes de conteneur
    <div className="@container/clients flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <AnnuaireClients clients={clients} />
    </div>
  );
}
