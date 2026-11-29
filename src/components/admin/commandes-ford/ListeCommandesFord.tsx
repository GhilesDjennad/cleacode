"use client";

import { memo, type MouseEvent } from "react";
import { ChevronRight } from "lucide-react";
import {
  BilanFacturation,
  EtatFacturation,
} from "@/components/admin/commandes-ford/EtatFacturation";
import {
  formaterMontant,
  etapeFacturation,
  libellePeriode,
  majuscule,
  moisEnCours,
  momentCommande,
  nomClient,
  nombreCles,
  pluriel,
  resumeArticles,
  type CommandeFordAdmin,
  type EtapeFacturation,
  type Moment,
  type MoisCommandes,
} from "@/lib/admin/affichageCommandesFord";
import { cn } from "@/lib/utils";

type Props = {
  mois: MoisCommandes[];
  // Le jour de la lecture : « Aujourd'hui » et « Hier » en partent
  aujourdhui: string;
  // L'adresse du panneau de la commande : le lien s'ouvre aussi dans un nouvel onglet
  adresseDe: (id: string) => string;
  onOuvrir: (id: string) => void;
};

// Les identifiants des titres de mois, pour y porter le focus
export const idMoisTableau = (periode: string) => `commandes-mois-${periode}`;
export const idMoisCartes = (periode: string) =>
  `commandes-mois-carte-${periode}`;

// Un tableau découpé par mois quand la page est assez large (requête de
// conteneur), des cartes sinon. La liste n'est redessinée que si elle change.
export const ListeCommandesFord = memo(function ListeCommandesFord(
  props: Props,
) {
  return (
    <>
      <Tableau {...props} />
      <Cartes {...props} />
    </>
  );
});

function Tableau({ mois, aujourdhui, adresseDe, onOuvrir }: Props) {
  return (
    // overflow-clip et non overflow-hidden : l'en-tête reste collé en haut au défilement
    <div className="hidden overflow-clip rounded-xl border bg-card shadow-xs @4xl/commandes:block">
      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">
          Commandes FORD, par mois, des plus récentes aux plus anciennes
        </caption>
        <thead className="sticky top-0 z-10 border-b bg-muted text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="py-3 pr-3 pl-4 font-medium">
              Client
            </th>
            <th scope="col" className="w-28 px-3 py-3 font-medium">
              Date
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Articles
            </th>
            <th scope="col" className="w-32 px-3 py-3 text-right font-medium">
              Montant
            </th>
            <th scope="col" className="w-36 px-3 py-3 font-medium">
              Facturation
            </th>
            <th scope="col" className="w-10">
              <span className="sr-only">Ouvrir</span>
            </th>
          </tr>
        </thead>
        {mois.map((groupe) => (
          <tbody key={groupe.periode} className="border-b last:border-0">
            <tr className="border-b bg-muted/40">
              <th
                scope="rowgroup"
                colSpan={3}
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
                  {pluriel(groupe.commandes.length, "commande")}
                </span>
              </th>
              <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                {formaterMontant(groupe.total)}
              </td>
              <td className="px-3 py-2.5">
                <BilanFacturation
                  aFacturer={groupe.aFacturer}
                  enCours={moisEnCours(groupe.periode, aujourdhui)}
                />
              </td>
              <td aria-hidden="true" />
            </tr>
            {groupe.commandes.map((commande) => (
              <Rangee
                key={commande.id}
                commande={commande}
                moment={momentCommande(commande.date, aujourdhui)}
                etape={etapeFacturation(commande, aujourdhui)}
                href={adresseDe(commande.id)}
                onOuvrir={onOuvrir}
              />
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

type PropsCommande = {
  commande: CommandeFordAdmin;
  moment: Moment | null;
  etape: EtapeFacturation;
  href: string;
  onOuvrir: (id: string) => void;
};

function Rangee({ commande, moment, etape, href, onOuvrir }: PropsCommande) {
  return (
    <tr className="group border-b align-middle transition-colors last:border-0 hover:bg-muted/40 has-[a:focus-visible]:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring">
      <td className="relative py-3 pr-3 pl-4">
        <LienCommande
          commande={commande}
          moment={moment}
          href={href}
          onOuvrir={onOuvrir}
          // Le lien couvre toute la rangée (rognée par le cadre du tableau)
          className="after:absolute after:inset-y-0 after:left-0 after:w-screen"
        />
      </td>
      <td className="px-3 py-3 whitespace-nowrap tabular-nums">
        {moment ? (
          <>
            <span className="block">{moment.jour}</span>{" "}
            <span className="block text-muted-foreground">{moment.heure}</span>
          </>
        ) : (
          "—"
        )}
      </td>
      <td className="px-3 py-3">
        <Articles commande={commande} />
      </td>
      <td className="px-3 py-3 text-right font-medium tabular-nums">
        {formaterMontant(commande.total)}
      </td>
      <td className="px-3 py-3">
        <EtatFacturation etape={etape} />
      </td>
      <td className="py-3 pr-4 text-muted-foreground">
        <ChevronRight
          className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </td>
    </tr>
  );
}

function Articles({ commande }: { commande: CommandeFordAdmin }) {
  if (commande.lignes.length === 0)
    return <span className="text-muted-foreground">Détail indisponible</span>;
  return (
    <>
      <span className="block truncate">{resumeArticles(commande.lignes)}</span>{" "}
      <span className="block text-muted-foreground tabular-nums">
        {pluriel(nombreCles(commande.lignes), "clé")}
      </span>
    </>
  );
}

function Cartes({ mois, aujourdhui, adresseDe, onOuvrir }: Props) {
  return (
    <div className="flex flex-col gap-6 @4xl/commandes:hidden">
      {mois.map((groupe) => (
        <section
          key={groupe.periode}
          aria-labelledby={idMoisCartes(groupe.periode)}
        >
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2
              id={idMoisCartes(groupe.periode)}
              tabIndex={-1}
              className="font-semibold outline-none"
            >
              {majuscule(libellePeriode(groupe.periode))}
            </h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              {pluriel(groupe.commandes.length, "commande")},{" "}
              {formaterMontant(groupe.total)}
            </p>
          </div>
          {groupe.aFacturer > 0 ? (
            <p className="mb-2">
              <BilanFacturation
                aFacturer={groupe.aFacturer}
                enCours={moisEnCours(groupe.periode, aujourdhui)}
              />
            </p>
          ) : null}
          <ul className="flex flex-col gap-2">
            {groupe.commandes.map((commande) => (
              <Carte
                key={commande.id}
                commande={commande}
                moment={momentCommande(commande.date, aujourdhui)}
                etape={etapeFacturation(commande, aujourdhui)}
                href={adresseDe(commande.id)}
                onOuvrir={onOuvrir}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Carte({ commande, moment, etape, href, onOuvrir }: PropsCommande) {
  return (
    <li className="relative rounded-xl border bg-card p-4 shadow-xs transition-colors hover:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring">
      <div className="flex items-start justify-between gap-3">
        <LienCommande
          commande={commande}
          moment={moment}
          href={href}
          onOuvrir={onOuvrir}
          className="flex-1 after:absolute after:inset-0 after:rounded-xl"
          nomEntier
        />
        <div className="shrink-0 text-right">
          <p className="font-medium tabular-nums">
            {formaterMontant(commande.total)}
          </p>
          {/* Déjà lue dans le nom du lien */}
          {moment ? (
            <p
              aria-hidden="true"
              className="text-sm text-muted-foreground tabular-nums"
            >
              {moment.jour} à {moment.heure}
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
        <p className="min-w-0 truncate text-sm">
          {commande.lignes.length > 0 ? (
            resumeArticles(commande.lignes)
          ) : (
            <span className="text-muted-foreground">Détail indisponible</span>
          )}
        </p>
        <EtatFacturation etape={etape} />
      </div>
    </li>
  );
}

type PropsLien = Omit<PropsCommande, "etape"> & {
  className: string;
  // Dans une carte, le nom passe à la ligne plutôt que d'être coupé
  nomEntier?: boolean;
};

// Un vrai lien : Ctrl+clic ou clic du milieu ouvre la commande dans un nouvel
// onglet ; un clic simple ouvre le panneau sans recharger la page. Son nom
// porte la date : deux commandes d'un même client ne se confondent pas.
function LienCommande({
  commande,
  moment,
  href,
  onOuvrir,
  className,
  nomEntier = false,
}: PropsLien) {
  function ouvrir(evenement: MouseEvent<HTMLAnchorElement>) {
    const modifie =
      evenement.metaKey ||
      evenement.ctrlKey ||
      evenement.shiftKey ||
      evenement.altKey;
    if (evenement.button !== 0 || modifie) return;
    evenement.preventDefault();
    onOuvrir(commande.id);
  }
  return (
    <a
      href={href}
      onClick={ouvrir}
      data-commande={commande.id}
      className={cn("block min-w-0 outline-none", className)}
    >
      <span
        className={cn(
          "block font-medium",
          nomEntier ? "text-pretty break-words" : "truncate",
          !commande.nomSociete?.trim() && "text-muted-foreground",
        )}
      >
        {nomClient(commande)}
      </span>{" "}
      <span className="block truncate text-sm text-muted-foreground tabular-nums">
        N°&nbsp;{commande.numeroClient}
      </span>
      {moment ? (
        <span className="sr-only">(commande {moment.phrase})</span>
      ) : null}
    </a>
  );
}
