"use client";

import { memo, type MouseEvent } from "react";
import { ChevronRight } from "lucide-react";
import {
  dateCourte,
  formaterMontant,
  libellePeriode,
  majuscule,
  nomClient,
  pluriel,
  type MoisFacture,
} from "@/lib/admin/affichageFacturesFord";
import type { FactureFord } from "@/lib/types/commande-ford";
import { cn } from "@/lib/utils";

type Props = {
  mois: MoisFacture[];
  // Le mois dont les factures viennent d'être créées, mis en évidence un instant
  recent: string | null;
  // L'adresse du panneau de la facture : le lien s'ouvre aussi dans un nouvel onglet
  adresseDe: (id: string) => string;
  onOuvrir: (id: string) => void;
};

// Les identifiants des titres de mois, pour y porter le focus
export const idMoisTableau = (periode: string) => `factures-mois-${periode}`;
export const idMoisCartes = (periode: string) =>
  `factures-mois-carte-${periode}`;

// Un tableau découpé par mois quand la page est assez large (requête de
// conteneur), des cartes sinon. La liste n'est redessinée que si elle change.
export const ListeFactures = memo(function ListeFactures(props: Props) {
  return (
    <>
      <Tableau {...props} />
      <Cartes {...props} />
    </>
  );
});

function Tableau({ mois, recent, adresseDe, onOuvrir }: Props) {
  return (
    // overflow-clip et non overflow-hidden : l'en-tête reste collé en haut au défilement
    <div className="hidden overflow-clip rounded-xl border bg-card shadow-xs @3xl/factures:block">
      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">Factures FORD, par mois</caption>
        <thead className="sticky top-0 z-10 border-b bg-muted text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="py-3 pr-3 pl-4 font-medium">
              Client
            </th>
            <th scope="col" className="w-36 px-3 py-3 font-medium">
              Créée le
            </th>
            <th scope="col" className="w-40 px-3 py-3 text-right font-medium">
              Montant
            </th>
            <th scope="col" className="w-10">
              <span className="sr-only">Ouvrir</span>
            </th>
          </tr>
        </thead>
        {mois.map((groupe) => (
          <tbody
            key={groupe.periode}
            data-recent={groupe.periode === recent || undefined}
            className="border-b transition-colors duration-700 last:border-0 data-recent:bg-primary/10"
          >
            <tr className="border-b bg-muted/40">
              <th
                scope="rowgroup"
                colSpan={2}
                className="py-2.5 pr-3 pl-4 text-left font-normal"
              >
                <span
                  id={idMoisTableau(groupe.periode)}
                  tabIndex={-1}
                  className="font-semibold outline-none"
                >
                  {majuscule(libellePeriode(groupe.periode))}
                </span>{" "}
                <span className="ml-1 text-muted-foreground">
                  {pluriel(groupe.factures.length, "facture")}
                </span>
              </th>
              <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                {formaterMontant(groupe.total)}
              </td>
              <td aria-hidden="true" />
            </tr>
            {groupe.factures.map((facture) => (
              <tr
                key={facture.id}
                className="group border-b align-middle transition-colors last:border-0 hover:bg-muted/40 has-[a:focus-visible]:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring"
              >
                <td className="relative py-3 pr-3 pl-4">
                  <LienFacture
                    facture={facture}
                    href={adresseDe(facture.id)}
                    onOuvrir={onOuvrir}
                    // Le lien couvre toute la rangée (rognée par le cadre du tableau)
                    className="after:absolute after:inset-y-0 after:left-0 after:w-screen"
                  />
                </td>
                <td className="px-3 py-3 whitespace-nowrap text-muted-foreground tabular-nums">
                  {dateCourte(facture.createdAt) ?? "—"}
                </td>
                <td className="px-3 py-3 text-right font-medium tabular-nums">
                  {formaterMontant(facture.montantTotal)}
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
        ))}
      </table>
    </div>
  );
}

function Cartes({ mois, recent, adresseDe, onOuvrir }: Props) {
  return (
    <div className="flex flex-col gap-6 @3xl/factures:hidden">
      {mois.map((groupe) => (
        <section
          key={groupe.periode}
          aria-labelledby={idMoisCartes(groupe.periode)}
          data-recent={groupe.periode === recent || undefined}
          className="-mx-2 rounded-xl px-2 py-1 transition-colors duration-700 data-recent:bg-primary/10"
        >
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h3
              id={idMoisCartes(groupe.periode)}
              tabIndex={-1}
              className="font-semibold outline-none"
            >
              {majuscule(libellePeriode(groupe.periode))}
            </h3>
            <p className="text-sm text-muted-foreground tabular-nums">
              {pluriel(groupe.factures.length, "facture")},{" "}
              {formaterMontant(groupe.total)}
            </p>
          </div>
          <ul className="flex flex-col gap-2">
            {groupe.factures.map((facture) => (
              <li
                key={facture.id}
                className="relative flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs transition-colors hover:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring"
              >
                <div className="min-w-0 flex-1">
                  <LienFacture
                    facture={facture}
                    href={adresseDe(facture.id)}
                    onOuvrir={onOuvrir}
                    className="after:absolute after:inset-0 after:rounded-xl"
                  />
                </div>
                <p className="shrink-0 text-right font-medium tabular-nums">
                  {formaterMontant(facture.montantTotal)}
                </p>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

type PropsLien = {
  facture: FactureFord;
  href: string;
  onOuvrir: (id: string) => void;
  className: string;
};

// Un vrai lien : Ctrl+clic ou clic du milieu ouvre la facture dans un nouvel
// onglet ; un clic simple ouvre le panneau sans recharger la page
function LienFacture({ facture, href, onOuvrir, className }: PropsLien) {
  function ouvrir(evenement: MouseEvent<HTMLAnchorElement>) {
    const modifie =
      evenement.metaKey ||
      evenement.ctrlKey ||
      evenement.shiftKey ||
      evenement.altKey;
    if (evenement.button !== 0 || modifie) return;
    evenement.preventDefault();
    onOuvrir(facture.id);
  }
  return (
    <a
      href={href}
      onClick={ouvrir}
      data-facture={facture.id}
      className={cn("block min-w-0 outline-none", className)}
    >
      <span
        className={cn(
          "block truncate font-medium",
          !facture.nomSociete?.trim() && "text-muted-foreground",
        )}
      >
        {nomClient(facture)}
      </span>{" "}
      <span className="block truncate text-sm text-muted-foreground tabular-nums">
        N°&nbsp;{facture.numeroClient}
      </span>
    </a>
  );
}
