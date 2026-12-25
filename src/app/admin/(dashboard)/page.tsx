import type { Metadata } from "next";
import { FileText, Hourglass, KeyRound, Package, Users } from "lucide-react";
import {
  BlocFord,
  CarteATraiter,
  CarteChiffreAffaires,
  CarteIndicateur,
  LienInfo,
  formaterNombre,
} from "@/components/admin/accueil/BlocsAccueil";
import { BoutonActualiser } from "@/components/admin/accueil/BoutonActualiser";
import { ChoixPeriode } from "@/components/admin/accueil/ChoixPeriode";
import {
  ResultatsPeriode,
  ZonePeriode,
} from "@/components/admin/accueil/ZonePeriode";
import { chargerAccueil, type EnAttente } from "@/lib/admin/accueil";
import {
  dateDuJour,
  heureEnLettres,
  ilYA,
  lirePeriode,
} from "@/lib/admin/periodes";

export const metadata: Metadata = {
  title: "Accueil",
};

// Les listes où mènent les cartes : chaque carte de devis ouvre directement
// l'onglet qui la concerne dans la page des demandes de devis
const LIENS = {
  devisAChiffrer: "/admin/demandes-devis",
  devisAPreparer: "/admin/demandes-devis?statut=a-preparer",
  devisEnvoyes: "/admin/demandes-devis?statut=envoyes",
  commandes: "/admin/commandes",
  clients: "/admin/clients",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AccueilAdminPage({ searchParams }: Props) {
  const parametres = await searchParams;
  const maintenant = new Date();
  const periode = lirePeriode(parametres, maintenant);
  const { aTraiter, activite } = await chargerAccueil(periode);

  const attente = (enAttente: EnAttente, rien: string) =>
    enAttente.plusAncienne
      ? `La plus ancienne : ${ilYA(enAttente.plusAncienne, maintenant)}`
      : rien;

  return (
    // Les grilles suivent la largeur réelle de la page (barre latérale
    // ouverte ou non), pas celle de l'écran : requêtes de conteneur.
    <div className="@container/accueil flex flex-col gap-10 p-4 sm:p-6 lg:p-8">
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">Accueil</h1>
          {/* Annoncé aux lecteurs d'écran quand l'heure change (Actualiser) */}
          <p role="status" className="mt-1 text-sm text-muted-foreground">
            {dateDuJour(maintenant)}, chiffres à jour à{" "}
            {heureEnLettres(maintenant)}.
          </p>
        </div>
        <BoutonActualiser />
      </header>

      {/* Ce qui attend maintenant, quelle que soit la période */}
      <section aria-labelledby="titre-a-traiter">
        <h2 id="titre-a-traiter" className="text-lg font-semibold">
          À traiter
        </h2>
        <div className="mt-4 grid gap-4 @2xl/accueil:grid-cols-3">
          <CarteATraiter
            href={LIENS.devisAChiffrer}
            icone={FileText}
            titre="Devis à envoyer"
            nombre={aTraiter.devisAEnvoyer.nombre}
            detail={attente(
              aTraiter.devisAEnvoyer,
              "Aucune demande en attente",
            )}
          />
          <CarteATraiter
            href={LIENS.commandes}
            icone={Package}
            titre="Commandes à préparer"
            nombre={aTraiter.commandesAPreparer.nombre}
            detail={attente(
              aTraiter.commandesAPreparer,
              "Aucune commande en attente",
            )}
          />
          <CarteATraiter
            href={LIENS.devisAPreparer}
            icone={KeyRound}
            titre="Devis payés à préparer"
            nombre={aTraiter.devisAPreparer}
            detail={
              aTraiter.devisAPreparer > 0
                ? "Payés, clé à fabriquer"
                : "Aucun devis payé en attente"
            }
          />
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
          <LienInfo href={LIENS.devisEnvoyes} icone={Hourglass}>
            {devisEnAttenteDePaiement(aTraiter.devisEnAttenteDePaiement)}
          </LienInfo>
          <LienInfo href={LIENS.clients} icone={Users}>
            {clientsProActifs(aTraiter.clientsProActifs)}
          </LienInfo>
        </ul>
      </section>

      <ZonePeriode>
        <section aria-labelledby="titre-activite">
          <div className="flex flex-col gap-4 @xl/accueil:flex-row @xl/accueil:items-start @xl/accueil:justify-between">
            <h2
              id="titre-activite"
              className="text-lg font-semibold @xl/accueil:mt-2"
            >
              Activité
            </h2>
            <ChoixPeriode
              periode={periode.code}
              debut={periode.saisie.debut}
              fin={periode.saisie.fin}
              aujourdhui={periode.aujourdhui}
            />
          </div>

          <ResultatsPeriode>
            {/* Annoncé quand la période change */}
            <p
              role="status"
              // Deux lignes réservées sur téléphone : « Tout » n'a pas de comparaison
              className="mt-3 min-h-10 text-sm text-pretty text-muted-foreground @lg/accueil:min-h-0"
            >
              {periode.libelle}
              {periode.comparaison && `, comparé à ${periode.comparaison}`}.
            </p>
            <div className="mt-4 grid gap-4 @xl/accueil:grid-cols-2 @4xl/accueil:grid-cols-3">
              <CarteChiffreAffaires
                chiffreAffaires={activite.chiffreAffaires}
                ventesCommandes={activite.ventesCommandes}
                ventesDevis={activite.ventesDevis}
                remboursements={activite.remboursements}
                className="@xl/accueil:col-span-2 @4xl/accueil:row-span-2"
              />
              <CarteIndicateur
                titre="Commandes payées"
                valeur={activite.commandes}
                format="nombre"
              />
              <CarteIndicateur
                titre="Demandes de devis"
                valeur={activite.demandesDevis}
                format="nombre"
              />
              <BlocFord
                commandes={activite.commandesFord}
                facturation={activite.facturationFord}
                className="@xl/accueil:col-span-2 @4xl/accueil:col-span-3"
              />
            </div>
          </ResultatsPeriode>
        </section>
      </ZonePeriode>
    </div>
  );
}

function devisEnAttenteDePaiement(nombre: number) {
  if (nombre === 0) return "Aucun devis en attente de paiement";
  if (nombre === 1) return "1 devis envoyé attend son paiement";
  return `${formaterNombre(nombre)} devis envoyés attendent leur paiement`;
}

function clientsProActifs(nombre: number) {
  if (nombre === 0) return "Aucun client pro actif";
  if (nombre === 1) return "1 client pro actif";
  return `${formaterNombre(nombre)} clients pro actifs`;
}
