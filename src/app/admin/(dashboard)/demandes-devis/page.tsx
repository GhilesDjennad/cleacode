import type { Metadata } from "next";
import { BoutonActualiser } from "@/components/admin/accueil/BoutonActualiser";
import { EnTeteDemandes } from "@/components/admin/demandes-devis/EnTeteDemandes";
import {
  ListeDemandes,
  ResumeListe,
} from "@/components/admin/demandes-devis/ListeDemandes";
import {
  OngletsDemandes,
  RechercheDemandes,
  ResultatsDemandes,
  ZoneDemandes,
} from "@/components/admin/demandes-devis/NavigationDemandes";
import { PanneauDemande } from "@/components/admin/demandes-devis/PanneauDemande";
import { adresseDemandes, lireFiltres } from "@/lib/admin/affichageDemandes";
import { chargerDemande, chargerDemandes } from "@/lib/admin/demandesDevis";

export const metadata: Metadata = {
  title: "Demandes de devis",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminDemandesDevisPage({ searchParams }: Props) {
  const vueDemandee = lireFiltres(await searchParams);
  const [liste, ouverte] = await Promise.all([
    chargerDemandes(vueDemandee),
    vueDemandee.demande ? chargerDemande(vueDemandee.demande) : null,
  ]);
  // La page réellement affichée (la dernière si l'adresse allait au-delà)
  const filtres = { ...vueDemandee, page: liste.page };
  // « Il y a 3 jours » : compté depuis la lecture de la base
  const maintenant = liste.luA;

  return (
    // Tableau ou cartes selon la largeur réelle de la page, barre latérale
    // ouverte ou non : requêtes de conteneur
    <div className="@container/demandes flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <EnTeteDemandes action={<BoutonActualiser />} />

      <ZoneDemandes filtres={filtres}>
        <div className="flex flex-col gap-4">
          <OngletsDemandes compteurs={liste.compteurs} />
          <div className="flex flex-col gap-3 @3xl/demandes:flex-row @3xl/demandes:items-center @3xl/demandes:justify-between">
            <RechercheDemandes />
            <ResumeListe liste={liste} filtres={filtres} />
          </div>
        </div>
        <ResultatsDemandes>
          <ListeDemandes
            liste={liste}
            filtres={filtres}
            maintenant={maintenant}
          />
        </ResultatsDemandes>
      </ZoneDemandes>

      {/* La clé change avec la demande : chaque panneau repart de son état initial */}
      {ouverte && filtres.demande ? (
        <PanneauDemande
          key={filtres.demande}
          ouverte={ouverte}
          adresseListe={adresseDemandes({ ...filtres, demande: null })}
          maintenant={maintenant}
        />
      ) : null}
    </div>
  );
}
