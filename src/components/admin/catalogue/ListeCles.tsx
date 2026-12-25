"use client";

import Image from "next/image";
import { memo, type MouseEvent } from "react";
import { ChevronRight, KeyRound, TriangleAlert } from "lucide-react";
import type { CleIndexee } from "@/lib/admin/filtresCatalogue";
import {
  CARTE,
  CLE_MODELE,
  LIBELLES_ALERTES,
  NUMERO_CLE,
  SUPPLEMENT_SANS_CARTE,
  TEXTES_ALERTES,
  formaterPrix,
  type Alerte,
  type CleAdmin,
} from "@/lib/admin/reglesCatalogue";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
import { cn } from "@/lib/utils";

type Props = {
  cles: CleIndexee[];
  // La clé qui vient d'être enregistrée, mise en évidence un instant
  recente: string | null;
  // L'adresse du panneau de la clé : le lien s'ouvre aussi dans un nouvel onglet
  adresseDe: (reference: string) => string;
  onOuvrir: (reference: string) => void;
};

// Tableau quand la page est assez large (requête de conteneur), cartes sinon.
// Quelques centaines de clés : la liste n'est redessinée que si elle change.
export const ListeCles = memo(function ListeCles(props: Props) {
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
        <caption className="sr-only">Clés du catalogue</caption>
        <thead className="sticky top-0 z-10 border-b bg-muted text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-1/3 py-3 pr-3 pl-4 font-medium">
              Clé
            </th>
            <th scope="col" className="w-32 px-3 py-3 font-medium">
              Type
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              À fournir par le client
            </th>
            <th scope="col" className="w-36 px-3 py-3 text-right font-medium">
              Prix
            </th>
            <th scope="col" className="w-10">
              <span className="sr-only">Ouvrir</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {cles.map(({ cle, alertes }) => (
            <tr
              key={cle.reference}
              data-recente={cle.reference === recente || undefined}
              className="group border-b align-middle transition-colors duration-700 last:border-0 hover:bg-muted/40 has-[a:focus-visible]:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring data-recente:bg-primary/10"
            >
              <td className="relative py-3 pr-3 pl-4">
                <div className="flex items-center gap-3">
                  <Vignette image={cle.image} className="size-10" />
                  <div className="min-w-0">
                    <LienCle
                      cle={cle}
                      href={adresseDe(cle.reference)}
                      onOuvrir={onOuvrir}
                      // Le lien couvre toute la rangée (rognée par le cadre du tableau)
                      className="after:absolute after:inset-y-0 after:left-0 after:w-screen"
                    />
                    <ARevoir alertes={alertes} />
                  </div>
                </div>
              </td>
              <td className="px-3 py-3">
                <TypeCle type={cle.type} />
              </td>
              <td className="px-3 py-3">
                <AFournir cle={cle} />
              </td>
              <td className="px-3 py-3 text-right">
                <Prix cle={cle} />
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
      {cles.map(({ cle, alertes }) => (
        <li
          key={cle.reference}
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
                <div className="shrink-0 text-right text-sm">
                  <Prix cle={cle} />
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <TypeCle type={cle.type} />
                <AFournir cle={cle} enCarte />
                <ARevoir alertes={alertes} />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

type PropsLien = {
  cle: CleAdmin;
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
      <span className="block truncate font-medium">
        {cle.marquePrincipale} {cle.modele}
      </span>
      <span className="block truncate text-muted-foreground tabular-nums">
        {cle.reference}
      </span>
    </a>
  );
}

function Vignette({
  image,
  className,
}: {
  image: string | null;
  className: string;
}) {
  const url = image ? (getUrlPhotoCleBrevetee(image) ?? null) : null;
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white",
        className,
      )}
    >
      {url ? (
        <Image
          src={url}
          alt=""
          fill
          sizes="56px"
          className="object-contain p-0.5"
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

function TypeCle({ type }: { type: CleAdmin["type"] }) {
  return type === "PASSE" ? (
    <span className="inline-flex h-6 items-center rounded-full bg-secondary px-2.5 text-xs font-medium text-secondary-foreground">
      Passe
    </span>
  ) : (
    <span className="inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium">
      Individuelle
    </span>
  );
}

// Ce que la fiche demande au client, en abrégé
function AFournir({
  cle,
  enCarte = false,
}: {
  cle: CleAdmin;
  enCarte?: boolean;
}) {
  const demandes: string[] = [];
  if (cle.prerequis.includes(NUMERO_CLE)) demandes.push("Numéro");
  if (cle.prerequis.includes(CARTE)) {
    demandes.push("Carte");
    if (
      cle.prerequis.includes(SUPPLEMENT_SANS_CARTE) &&
      cle.supplementSansCarte
    ) {
      demandes.push(`+${formaterPrix(cle.supplementSansCarte)} sans carte`);
    }
    if (cle.attestations.length > 0) {
      demandes.push(
        cle.attestations.length === 1
          ? "1 attestation"
          : `${cle.attestations.length} attestations`,
      );
    }
  }
  if (cle.prerequis.includes(CLE_MODELE)) demandes.push("Clé modèle");

  const classes =
    "inline-flex h-6 items-center rounded-md bg-muted px-2 text-xs whitespace-nowrap";
  // Dans une carte, les étiquettes suivent celle du type, sur les mêmes lignes
  if (enCarte) {
    return demandes.map((demande) => (
      <span key={demande} className={classes}>
        {demande}
      </span>
    ));
  }
  if (demandes.length === 0)
    return <span className="text-muted-foreground">Rien</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {demandes.map((demande) => (
        <li key={demande} className={classes}>
          {demande}
        </li>
      ))}
    </ul>
  );
}

function Prix({ cle }: { cle: CleAdmin }) {
  return (
    <div className="tabular-nums">
      <p className="font-medium">{formaterPrix(cle.prix)}</p>
      {cle.prixPro !== null ? (
        <p className="text-xs text-muted-foreground">
          Pro {formaterPrix(cle.prixPro)}
        </p>
      ) : null}
    </div>
  );
}

// Ce qui ne va sans doute pas, en abrégé ; le détail est dans le panneau
function ARevoir({ alertes }: { alertes: Alerte[] }) {
  if (alertes.length === 0) return null;
  return (
    <span className="mt-1 flex w-full flex-col gap-0.5">
      {alertes.map((alerte) => (
        <span
          key={alerte}
          title={TEXTES_ALERTES[alerte]}
          className="inline-flex items-center gap-1 text-xs font-medium text-warning"
        >
          <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {LIBELLES_ALERTES[alerte]}
        </span>
      ))}
    </span>
  );
}
