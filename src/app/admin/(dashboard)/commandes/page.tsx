import type { Metadata } from "next";
import { BoutonActualiser } from "@/components/admin/accueil/BoutonActualiser";
import { EnTeteCommandes } from "@/components/admin/commandes/EnTeteCommandes";
import {
  ListeCommandes,
  ResumeListe,
} from "@/components/admin/commandes/ListeCommandes";
import {
  OngletsCommandes,
  RechercheCommandes,
  ResultatsCommandes,
  ZoneCommandes,
} from "@/components/admin/commandes/NavigationCommandes";
import { PanneauCommande } from "@/components/admin/commandes/PanneauCommande";
import { adresseCommandes, lireFiltres } from "@/lib/admin/affichageCommandes";
import { chargerCommande, chargerCommandes } from "@/lib/admin/commandes";

export const metadata: Metadata = {
  title: "Commandes de clés brevetées",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminCommandesPage({ searchParams }: Props) {
  const demandes = lireFiltres(await searchParams);
  const [liste, ouverte] = await Promise.all([
    chargerCommandes(demandes),
    demandes.commande ? chargerCommande(demandes.commande) : null,
  ]);
  // La page réellement affichée (la dernière si l'adresse allait au-delà)
  const filtres = { ...demandes, page: liste.page };
  // « Il y a 3 jours » : compté depuis la lecture de la base
  const maintenant = liste.luA;

  return (
    // Tableau ou cartes selon la largeur réelle de la page, barre latérale
    // ouverte ou non : requêtes de conteneur
    <div className="@container/commandes flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <EnTeteCommandes action={<BoutonActualiser />} />

      <ZoneCommandes filtres={filtres}>
        <div className="flex flex-col gap-4">
          <OngletsCommandes compteurs={liste.compteurs} />
          <div className="flex flex-col gap-3 @3xl/commandes:flex-row @3xl/commandes:items-center @3xl/commandes:justify-between">
            <RechercheCommandes />
            <ResumeListe liste={liste} filtres={filtres} />
          </div>
        </div>
        <ResultatsCommandes>
          <ListeCommandes
            liste={liste}
            filtres={filtres}
            maintenant={maintenant}
          />
        </ResultatsCommandes>
      </ZoneCommandes>

      {/* La clé change avec la commande : chaque panneau repart de son état initial */}
      {ouverte && filtres.commande ? (
        <PanneauCommande
          key={filtres.commande}
          ouverte={ouverte}
          adresseListe={adresseCommandes({ ...filtres, commande: null })}
          maintenant={maintenant}
        />
      ) : null}
    </div>
  );
}
