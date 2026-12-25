"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { IndicateurOuverture } from "@/components/commun/IndicateurOuverture";
import { Button } from "@/components/ui/button";
import { ChampQuantite, QUANTITE_MAX } from "@/components/ford/ChampQuantite";
import {
  celluleCle,
  celluleCommande,
  cellulePrix,
  celluleReferences,
  classesLigne,
} from "@/components/ford/GabaritFord";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import type { CleFord } from "@/lib/types/cle-ford";
import { cn } from "@/lib/utils";

// Références Ford montrées dans la liste ; toutes sont sur la fiche
const REFERENCES_VISIBLES = 4;

// Durée du « Ajouté » sur le bouton
const DUREE_CONFIRMATION_MS = 2500;

type LigneCatalogueFordProps = {
  cle: CleFord;
  // Les références Ford qui répondent à la recherche
  trouvees: string[];
  // Quantité déjà dans la commande
  enCommande: number;
  onAjouter: (cle: CleFord, quantite: number) => void;
};

// Une clé du catalogue, que l'on ajoute à la commande sans quitter la liste
export function LigneCatalogueFord({
  cle,
  trouvees,
  enCommande,
  onAjouter,
}: LigneCatalogueFordProps) {
  const [quantite, setQuantite] = useState(1);
  const [ajoute, setAjoute] = useState(false);
  const minuteur = useRef<number | undefined>(undefined);
  const idReference = useId();

  useEffect(() => () => window.clearTimeout(minuteur.current), []);

  // Une référence ne dépasse jamais 999 dans la commande
  const possibles = QUANTITE_MAX - enCommande;
  const complet = possibles < 1;

  function ajouter(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (complet) return;
    onAjouter(cle, Math.min(quantite, possibles));
    setQuantite(1);
    setAjoute(true);
    window.clearTimeout(minuteur.current);
    minuteur.current = window.setTimeout(
      () => setAjoute(false),
      DUREE_CONFIRMATION_MS,
    );
  }

  return (
    <form onSubmit={ajouter} className={classesLigne}>
      <div className={celluleCle}>
        <h3 className="font-semibold text-pretty">
          <Link
            href={`/catalogue-ford/${cle.id}`}
            aria-describedby={cle.titre ? idReference : undefined}
            className="rounded-sm underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {cle.titre || cle.referenceCleacode}
            <IndicateurOuverture className="ml-1.5 inline size-3.5 align-middle text-muted-foreground" />
          </Link>
        </h3>
        {cle.titre && (
          <p id={idReference} className="mt-0.5 text-sm text-muted-foreground">
            Réf. Cleacode{" "}
            <span className="font-medium text-foreground tabular-nums">
              {cle.referenceCleacode}
            </span>
          </p>
        )}
      </div>

      <div className={celluleReferences}>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground lg:sr-only">
          Références Ford
        </p>
        <ReferencesFord references={cle.referencesFord} trouvees={trouvees} />
      </div>

      <p className={cellulePrix}>
        <span className="sr-only">Prix unitaire : </span>
        <span className="font-semibold whitespace-nowrap tabular-nums">
          {formaterPrix(cle.prix)}
        </span>
        <span
          aria-hidden="true"
          className="block text-xs text-muted-foreground lg:hidden"
        >
          l&apos;unité
        </span>
      </p>

      <div className={celluleCommande}>
        <div className="flex items-center gap-2">
          <ChampQuantite
            quantite={quantite}
            onQuantite={setQuantite}
            nom={cle.referenceCleacode}
            max={Math.max(1, possibles)}
            disabled={complet}
          />
          <Button
            type="submit"
            disabled={complet}
            // Le nom dit quelle clé : la liste compte un bouton par ligne
            aria-label={`${ajoute ? "Ajouté" : "Ajouter"} à la commande, ${cle.referenceCleacode}`}
            className="h-11 min-w-26 flex-1 gap-1.5 px-4 motion-safe:active:scale-[0.97] sm:flex-none lg:h-10"
          >
            {ajoute ? (
              <Check aria-hidden="true" />
            ) : (
              <Plus aria-hidden="true" />
            )}
            {ajoute ? "Ajouté" : "Ajouter"}
            {/* « à la commande » écrit entre sm et lg, où la place le permet */}
            <span className="hidden sm:inline lg:hidden">à la commande</span>
          </Button>
        </div>
        {enCommande > 0 && (
          <p
            className={cn(
              "mt-1.5 text-xs font-medium",
              complet ? "text-foreground" : "text-primary",
            )}
          >
            {complet
              ? `Maximum atteint : ${QUANTITE_MAX} dans votre commande`
              : `Déjà ${enCommande} dans votre commande`}
          </p>
        )}
      </div>
    </form>
  );
}

// Les références trouvées d'abord, surlignées ; au-delà de quatre, un
// compteur renvoie à la fiche
function ReferencesFord({
  references,
  trouvees,
}: {
  references: string[];
  trouvees: string[];
}) {
  if (references.length === 0) {
    return <p className="text-sm text-muted-foreground">Non renseignées</p>;
  }

  const autres = references.filter(
    (reference) => !trouvees.includes(reference),
  );
  const visibles = [
    ...trouvees,
    ...autres.slice(0, Math.max(0, REFERENCES_VISIBLES - trouvees.length)),
  ];
  const cachees = references.length - visibles.length;

  return (
    <ul className="flex flex-wrap gap-1.5">
      {visibles.map((reference, rang) => (
        <li key={`${reference}-${rang}`}>
          {trouvees.includes(reference) ? (
            <mark className="inline-flex rounded-md bg-primary/10 px-2 py-0.5 text-sm font-semibold text-primary tabular-nums ring-1 ring-primary/30 ring-inset">
              {reference}
            </mark>
          ) : (
            <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-sm tabular-nums">
              {reference}
            </span>
          )}
        </li>
      ))}
      {cachees > 0 && (
        <li className="self-center text-sm text-muted-foreground">
          <span aria-hidden="true">+{cachees}</span>
          <span className="sr-only">
            et {cachees} autre{cachees > 1 ? "s" : ""}, sur la fiche
          </span>
        </li>
      )}
    </ul>
  );
}
