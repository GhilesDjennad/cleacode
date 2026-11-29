"use client";

import { memo, useState, type MouseEvent } from "react";
import { ChevronRight, KeyRound } from "lucide-react";
import type { CleTrouvee } from "@/lib/admin/filtresCatalogueFord";
import {
  adressePhoto,
  formaterPrix,
  type CleFordAdmin,
} from "@/lib/admin/reglesCatalogueFord";
import { cn } from "@/lib/utils";

type Props = {
  cles: CleTrouvee[];
  // La clé qui vient d'être enregistrée, mise en évidence un instant
  recente: string | null;
  // L'adresse du panneau de la clé : le lien s'ouvre aussi dans un nouvel onglet
  adresseDe: (reference: string) => string;
  onOuvrir: (reference: string) => void;
};

// Tableau quand la page est assez large (requête de conteneur), cartes sinon.
// La liste n'est redessinée que si elle change.
export const ListeClesFord = memo(function ListeClesFord(props: Props) {
  return (
    <>
      <Tableau {...props} />
      <Cartes {...props} />
    </>
  );
});

function Tableau({ cles, recente, adresseDe, onOuvrir }: Props) {
  return (
    // overflow-clip et non overflow-hidden : l'en-tête reste collé en haut au défilement
    <div className="hidden overflow-clip rounded-xl border bg-card shadow-xs @4xl/catalogue:block">
      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">Clés du catalogue FORD</caption>
        <thead className="sticky top-0 z-10 border-b bg-muted text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-2/5 py-3 pr-3 pl-4 font-medium">
              Clé
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Références Ford
            </th>
            <th scope="col" className="w-32 px-3 py-3 text-right font-medium">
              Prix
            </th>
            <th scope="col" className="w-10">
              <span className="sr-only">Ouvrir</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {cles.map(({ cle, trouvees }) => (
            <tr
              key={cle.id}
              data-recente={cle.reference === recente || undefined}
              className="group border-b align-middle transition-colors duration-700 last:border-0 hover:bg-muted/40 has-[a:focus-visible]:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring data-recente:bg-primary/10"
            >
              <td className="relative py-3 pr-3 pl-4">
                <div className="flex items-center gap-3">
                  <Vignette image={cle.image} className="size-10" />
                  <LienCle
                    cle={cle}
                    href={adresseDe(cle.reference)}
                    onOuvrir={onOuvrir}
                    // Le lien couvre toute la rangée (rognée par le cadre du tableau)
                    className="min-w-0 after:absolute after:inset-y-0 after:left-0 after:w-screen"
                  />
                </div>
              </td>
              <td className="px-3 py-3">
                <ReferencesFord
                  references={cle.referencesFord}
                  trouvees={trouvees}
                  maximum={3}
                />
              </td>
              <td className="px-3 py-3 text-right font-medium tabular-nums">
                {formaterPrix(cle.prix)}
              </td>
              <td className="py-3 pr-4 text-muted-foreground">
                <ChevronRight
                  className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cartes({ cles, recente, adresseDe, onOuvrir }: Props) {
  return (
    <ul className="flex flex-col gap-3 @4xl/catalogue:hidden">
      {cles.map(({ cle, trouvees }) => (
        <li
          key={cle.id}
          data-recente={cle.reference === recente || undefined}
          className="relative rounded-xl border bg-card p-3 shadow-xs transition-colors duration-700 hover:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring data-recente:bg-primary/10"
        >
          <div className="flex gap-3">
            <Vignette image={cle.image} className="size-14" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <LienCle
                  cle={cle}
                  href={adresseDe(cle.reference)}
                  onOuvrir={onOuvrir}
                  className="min-w-0 flex-1 after:absolute after:inset-0 after:rounded-xl"
                />
                <p className="shrink-0 text-right text-sm font-medium tabular-nums">
                  {formaterPrix(cle.prix)}
                </p>
              </div>
              <div className="mt-2">
                <ReferencesFord
                  references={cle.referencesFord}
                  trouvees={trouvees}
                  maximum={3}
                />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

type PropsLien = {
  cle: CleFordAdmin;
  href: string;
  onOuvrir: (reference: string) => void;
  className: string;
};

// Un vrai lien : Ctrl+clic ou clic du milieu ouvre la clé dans un nouvel
// onglet ; un clic simple ouvre le panneau sans recharger la page
function LienCle({ cle, href, onOuvrir, className }: PropsLien) {
  function ouvrir(evenement: MouseEvent<HTMLAnchorElement>) {
    const modifie =
      evenement.metaKey ||
      evenement.ctrlKey ||
      evenement.shiftKey ||
      evenement.altKey;
    if (evenement.button !== 0 || modifie) return;
    evenement.preventDefault();
    onOuvrir(cle.reference);
  }
  return (
    <a
      href={href}
      onClick={ouvrir}
      data-cle={cle.reference}
      className={cn("block outline-none", className)}
    >
      <span className="block truncate font-medium tabular-nums">
        {cle.reference}
      </span>
      {cle.titre ? (
        <>
          {" "}
          <span className="block truncate text-muted-foreground">
            {cle.titre}
          </span>
        </>
      ) : null}
    </a>
  );
}

// Les références Ford en étiquettes. Pendant une recherche, celles qui y
// répondent passent en tête et ressortent, même au-delà du maximum affiché.
function ReferencesFord({
  references,
  trouvees,
  maximum,
}: {
  references: string[];
  trouvees: string[];
  maximum: number;
}) {
  if (references.length === 0)
    return <span className="text-muted-foreground">Aucune</span>;
  const enAvant = new Set(trouvees);
  const ordonnees = [
    ...trouvees,
    ...references.filter((reference) => !enAvant.has(reference)),
  ];
  const montrees = ordonnees.slice(0, Math.max(maximum, trouvees.length));
  const reste = ordonnees.length - montrees.length;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {montrees.map((reference, index) => (
        <li
          key={`${reference}-${index}`}
          className={cn(
            "inline-flex h-6 max-w-full items-center rounded-md bg-muted px-2 text-xs whitespace-nowrap tabular-nums",
            enAvant.has(reference) &&
              "bg-primary/10 font-medium text-foreground ring-1 ring-primary/30 ring-inset",
          )}
        >
          <span className="truncate">{reference}</span>
          {enAvant.has(reference) ? (
            <span className="sr-only"> (trouvée)</span>
          ) : null}
        </li>
      ))}
      {reste > 0 ? (
        <li className="inline-flex h-6 items-center rounded-md border border-dashed px-2 text-xs text-muted-foreground tabular-nums">
          +{reste}
          <span className="sr-only">
            {" "}
            {reste > 1 ? "autres références" : "autre référence"}
          </span>
        </li>
      ) : null}
    </ul>
  );
}

function Vignette({
  image,
  className,
}: {
  image: string | null;
  className: string;
}) {
  const adresse = adressePhoto(image);
  // Une adresse qui ne répond plus : la vignette vide plutôt qu'une image cassée
  const [echec, setEchec] = useState<string | null>(null);
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white",
        className,
      )}
    >
      {adresse && echec !== adresse ? (
        // eslint-disable-next-line @next/next/no-img-element -- les photos viennent du bucket ou d'anciens chemins : next/image demanderait de déclarer chaque adresse
        <img
          src={adresse}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setEchec(adresse)}
          className="size-full object-contain p-0.5"
        />
      ) : (
        <KeyRound
          className="size-4 text-muted-foreground/60"
          aria-hidden="true"
        />
      )}
    </span>
  );
}
