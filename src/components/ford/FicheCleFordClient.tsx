"use client";

import {
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ArrowLeft, Check, Plus, ReceiptText } from "lucide-react";
import { ChampQuantite, QUANTITE_MAX } from "@/components/ford/ChampQuantite";
import {
  classesCarteCommande,
  classesColonneInfos,
  classesColonnePhoto,
  classesGrilleFiche,
  classesPageFiche,
} from "@/components/ford/GabaritFord";
import { useOuvertureCommande } from "@/components/ford/OuvertureCommandeFord";
import { PhotoCleFord } from "@/components/ford/PhotoCleFord";
import { Button } from "@/components/ui/button";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { useCartFord } from "@/lib/ford/CartFordContext";
import {
  ADRESSE_CATALOGUE_FORD,
  lireRetourCatalogueFord,
} from "@/lib/ford/retourCatalogueFord";
import type { CleFord } from "@/lib/types/cle-ford";
import { cn } from "@/lib/utils";

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

const lienRetour =
  "flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// L'adresse du catalogue vit dans le navigateur : côté serveur, et pendant
// l'hydratation, on part du début du catalogue
const ignorerAbonnement = () => () => {};
const retourParDefaut = () => ADRESSE_CATALOGUE_FORD;

type FicheCleFordClientProps = {
  cleFord: CleFord;
};

export function FicheCleFordClient({ cleFord }: FicheCleFordClientProps) {
  const retour = useSyncExternalStore(
    ignorerAbonnement,
    lireRetourCatalogueFord,
    retourParDefaut,
  );
  const { lignes, ajouter } = useCartFord();
  const { ouvrir } = useOuvertureCommande();
  const [quantite, setQuantite] = useState(1);
  // La dernière quantité ajoutée depuis cette fiche, pour la confirmation
  const [ajoutee, setAjoutee] = useState<number | null>(null);
  const [annonce, setAnnonce] = useState("");

  const nom = cleFord.titre || cleFord.referenceCleacode;
  const enCommande =
    lignes.find((ligne) => ligne.produit.id === cleFord.id)?.quantite ?? 0;
  // Une référence ne dépasse jamais 999 dans la commande
  const possibles = QUANTITE_MAX - enCommande;
  const complet = possibles < 1;

  function ajouterALaCommande(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (complet) return;
    const ajout = Math.min(quantite, possibles);
    ajouter(cleFord, ajout);
    setAjoutee(ajout);
    setQuantite(1);
    setAnnonce(
      `Ajouté à votre commande : ${ajout} × ${cleFord.referenceCleacode}. Vous en avez maintenant ${enCommande + ajout}.`,
    );
  }

  return (
    <main id="contenu" className={classesPageFiche}>
      <Link href={retour} className={lienRetour}>
        <ArrowLeft aria-hidden="true" className="size-4" />
        Retour au catalogue
      </Link>

      <div className={classesGrilleFiche}>
        <div className={classesColonneInfos}>
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {nom}
          </h1>

          <dl className="divide-y border-y">
            <Info libelle="Référence Cleacode">
              <span className="font-medium tabular-nums select-all">
                {cleFord.referenceCleacode}
              </span>
            </Info>
            <Info libelle="Références Ford">
              {cleFord.referencesFord.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {cleFord.referencesFord.map((reference, rang) => (
                    <li
                      key={`${reference}-${rang}`}
                      className="rounded-md bg-muted px-2 py-0.5 text-sm font-medium tabular-nums select-all"
                    >
                      {reference}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-muted-foreground">Non renseignées</span>
              )}
            </Info>
          </dl>

          <section
            aria-labelledby="titre-commander"
            className={classesCarteCommande}
          >
            <h2 id="titre-commander" className="sr-only">
              Commander cette clé
            </h2>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-3xl font-bold text-primary tabular-nums">
                {formaterPrix(cleFord.prix)}
              </span>
              <span className="text-sm text-muted-foreground">
                l&apos;unité
              </span>
            </p>

            <form onSubmit={ajouterALaCommande} className="mt-5">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <div>
                  <label
                    htmlFor="quantite-cle"
                    className="block text-sm font-medium"
                  >
                    Quantité
                  </label>
                  <ChampQuantite
                    id="quantite-cle"
                    libelleVisible
                    taille="grande"
                    quantite={quantite}
                    onQuantite={setQuantite}
                    nom={cleFord.referenceCleacode}
                    max={Math.max(1, possibles)}
                    disabled={complet}
                    className="mt-2"
                  />
                </div>
                <p className="pb-3 text-sm text-muted-foreground">
                  Total{" "}
                  <span className="text-base font-semibold text-foreground tabular-nums">
                    {formaterPrix(cleFord.prix * quantite)}
                  </span>
                </p>
              </div>
              <Button
                type="submit"
                disabled={complet}
                className={cn("mt-5 h-12 w-full gap-2 text-base", pression)}
              >
                <Plus aria-hidden="true" />
                Ajouter à la commande
              </Button>
            </form>

            {enCommande > 0 && (
              <EtatCommande
                ajoutee={ajoutee}
                enCommande={enCommande}
                complet={complet}
                retour={retour}
                onVoir={ouvrir}
              />
            )}
            <p role="status" className="sr-only">
              {annonce}
            </p>
          </section>

          <p className="flex items-start gap-2 text-sm text-pretty text-muted-foreground">
            <ReceiptText
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            Pas de paiement en ligne : vos commandes du mois sont réunies sur
            une seule facture.
          </p>
        </div>

        <div className={classesColonnePhoto}>
          <PhotoCleFord
            image={cleFord.image}
            nom={
              cleFord.titre
                ? `${cleFord.titre}, réf. ${cleFord.referenceCleacode}`
                : cleFord.referenceCleacode
            }
          />
        </div>
      </div>
    </main>
  );
}

type EtatCommandeProps = {
  ajoutee: number | null;
  enCommande: number;
  complet: boolean;
  retour: string;
  onVoir: () => void;
};

// Après un ajout : la confirmation et les deux suites possibles. Sinon, ce
// que la commande contient déjà de cette clé.
function EtatCommande({
  ajoutee,
  enCommande,
  complet,
  retour,
  onVoir,
}: EtatCommandeProps) {
  const lien =
    "rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border bg-muted/40 px-4 py-3 text-sm">
      <p className="flex items-start gap-2">
        {ajoutee !== null && (
          <Check aria-hidden="true" className="mt-0.5 size-4 text-success" />
        )}
        <span>
          {ajoutee !== null && <>Ajouté à votre commande. </>}
          {complet
            ? `Maximum atteint : ${QUANTITE_MAX} dans votre commande.`
            : ajoutee !== null
              ? `Vous en avez maintenant ${enCommande}.`
              : `Déjà ${enCommande} dans votre commande.`}
        </span>
      </p>
      <div className="flex gap-4">
        <button type="button" onClick={onVoir} className={lien}>
          Voir la commande
        </button>
        {ajoutee !== null && (
          <Link href={retour} className={lien}>
            Retour au catalogue
          </Link>
        )}
      </div>
    </div>
  );
}

function Info({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-muted-foreground sm:pt-0.5">{libelle}</dt>
      <dd>{children}</dd>
    </div>
  );
}
