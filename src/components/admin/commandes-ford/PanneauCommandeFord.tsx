"use client";

import Link from "next/link";
import { Fragment, useRef, useState, type RefObject } from "react";
import {
  ArrowRight,
  ListFilter,
  SearchX,
  TriangleAlert,
  X,
} from "lucide-react";
import { EtatFacturation } from "@/components/admin/commandes-ford/EtatFacturation";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  arrondir,
  dateComplete,
  duMois,
  etapeFacturation,
  formaterMontant,
  memeCible,
  nomClient,
  nombreCles,
  pluriel,
  sommeLignes,
  type Cible,
  type CommandeFordAdmin,
  type EtapeFacturation,
} from "@/lib/admin/affichageCommandesFord";
import { cn } from "@/lib/utils";

type Affichage = {
  cible: Cible;
  ouvert: boolean;
};

type Props = {
  cible: Cible;
  commandes: CommandeFordAdmin[];
  // Le jour de la lecture : dit si le mois de la commande est terminé
  aujourdhui: string;
  onFermer: () => void;
  // Le panneau a quitté la page (après son animation)
  onFerme: () => void;
  // Ferme le panneau et ne garde dans la liste que les commandes de ce client
  onFiltrerClient: (numeroClient: string) => void;
};

// Le détail d'une commande, lu comme un bon de commande : le client, la
// facturation, puis les lignes avec leurs montants alignés et le total
export function PanneauCommandeFord({
  cible,
  commandes,
  aujourdhui,
  onFermer,
  onFerme,
  onFiltrerClient,
}: Props) {
  const ouvert = cible !== null;
  // Pendant l'animation de fermeture, le panneau garde ce qu'il montrait
  const [affichage, setAffichage] = useState<Affichage>(() => ({
    cible,
    ouvert,
  }));
  if (
    ouvert !== affichage.ouvert ||
    (ouvert && !memeCible(cible, affichage.cible))
  ) {
    setAffichage({ cible: cible ?? affichage.cible, ouvert });
  }
  const affichee = affichage.cible;
  const commande = affichee
    ? (commandes.find((candidate) => candidate.id === affichee.id) ?? null)
    : null;

  // Le titre reçoit le focus à l'ouverture : la lecture commence par le haut
  const titre = useRef<HTMLHeadingElement>(null);

  // Retiré de la page juste après la fin de l'animation de fermeture : on
  // attend qu'il soit parti (et le focus rendu) avant de prévenir la liste
  const popup = useRef<HTMLDivElement>(null);
  function quandFerme() {
    let images = 0;
    const attendre = () => {
      if (popup.current && images++ < 30) requestAnimationFrame(attendre);
      else onFerme();
    };
    requestAnimationFrame(attendre);
  }

  return (
    <Sheet
      open={ouvert}
      onOpenChange={(ouvrir) => {
        if (!ouvrir) onFermer();
      }}
      onOpenChangeComplete={(ouvrir) => {
        if (!ouvrir) quandFerme();
      }}
    >
      <SheetContent
        ref={popup}
        side="right"
        showCloseButton={false}
        initialFocus={titre}
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {affichee === null ? null : commande ? (
          <DetailCommande
            commande={commande}
            aujourdhui={aujourdhui}
            titre={titre}
            onFermer={onFermer}
            onFiltrerClient={onFiltrerClient}
          />
        ) : (
          <Introuvable titre={titre} onFermer={onFermer} />
        )}
      </SheetContent>
    </Sheet>
  );
}

type PropsDetail = {
  commande: CommandeFordAdmin;
  aujourdhui: string;
  titre: RefObject<HTMLHeadingElement | null>;
  onFermer: () => void;
  onFiltrerClient: (numeroClient: string) => void;
};

function DetailCommande({
  commande,
  aujourdhui,
  titre,
  onFermer,
  onFiltrerClient,
}: PropsDetail) {
  const date = dateComplete(commande.date);
  // Des lignes illisibles ne comptent ni clé ni référence : « — »
  const detail = commande.lignes.length > 0;
  return (
    <>
      <SheetHeader className="flex-row items-start gap-3 border-b px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <SheetTitle
            ref={titre}
            tabIndex={-1}
            className="text-lg font-semibold text-balance outline-none"
          >
            {nomClient(commande)}
          </SheetTitle>
          <SheetDescription>
            {date ? `Commande du ${date}` : "Commande"}, n°&nbsp;client{" "}
            <span className="font-medium text-foreground tabular-nums">
              {commande.numeroClient}
            </span>
          </SheetDescription>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onFermer}
          className="-mt-1 -mr-2 shrink-0"
        >
          <X aria-hidden="true" />
          <span className="sr-only">Fermer</span>
        </Button>
      </SheetHeader>

      <div className="@container/panneau min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-6 px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-4 rounded-xl border bg-muted/40 p-4">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 @md/panneau:grid-cols-[1fr_auto_auto]">
              <div className="col-span-2 @md/panneau:col-span-1">
                <dt className="text-sm text-muted-foreground">
                  Montant de la commande
                </dt>
                <dd className="text-2xl font-semibold tracking-tight tabular-nums">
                  {formaterMontant(commande.total)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Clés</dt>
                <dd className="font-medium tabular-nums">
                  {detail
                    ? nombreCles(commande.lignes).toLocaleString("fr-FR")
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Références</dt>
                <dd className="font-medium tabular-nums">
                  {detail
                    ? commande.lignes.length.toLocaleString("fr-FR")
                    : "—"}
                </dd>
              </div>
            </dl>

            <Facturation commande={commande} aujourdhui={aujourdhui} />

            <div className="flex flex-wrap gap-2">
              <Link
                href={`/admin/clients?client=${encodeURIComponent(commande.clientId)}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Voir la fiche du client
                <ArrowRight aria-hidden="true" />
              </Link>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onFiltrerClient(commande.numeroClient)}
              >
                <ListFilter aria-hidden="true" />
                Toutes ses commandes
              </Button>
            </div>
          </div>

          <section aria-labelledby="commande-articles">
            <h3 id="commande-articles" className="mb-3 font-semibold">
              Articles
            </h3>
            <Articles commande={commande} />
          </section>
        </div>
      </div>
    </>
  );
}

// Facturée : le chemin vers sa facture. Sinon : quand elle le sera, et où
// la facturer une fois son mois terminé.
function Facturation({
  commande,
  aujourdhui,
}: {
  commande: CommandeFordAdmin;
  aujourdhui: string;
}) {
  const etape = etapeFacturation(commande, aujourdhui);
  const lien = lienFacturation(commande, etape);
  return (
    <div className="flex flex-col gap-2 border-t pt-4 @md/panneau:flex-row @md/panneau:items-center @md/panneau:justify-between">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-pretty">
        <EtatFacturation etape={etape} />{" "}
        <span className="text-muted-foreground">
          {EXPLICATIONS[etape](duMois(commande.periode))}
        </span>
      </p>
      {lien ? (
        <Link
          href={lien.href}
          className={cn(
            buttonVariants({ variant: "link", size: "sm" }),
            "h-auto shrink-0 self-start px-0",
          )}
        >
          {lien.libelle}
          <ArrowRight aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

// Une commande du mois en cours n'a pas encore à être facturée : pas de lien
function lienFacturation(commande: CommandeFordAdmin, etape: EtapeFacturation) {
  if (commande.factureId !== null) {
    return {
      href: `/admin/factures-ford?facture=${encodeURIComponent(commande.factureId)}`,
      libelle: "Voir la facture",
    };
  }
  return etape === "a-facturer"
    ? { href: "/admin/factures-ford", libelle: "Aller aux factures FORD" }
    : null;
}

const EXPLICATIONS: Record<
  EtapeFacturation,
  (duMoisCommande: string) => string
> = {
  facturee: () => "Elle figure sur une facture FORD.",
  "fin-de-mois": (duMoisCommande) =>
    `Elle sera facturée à la fin du mois, avec les commandes ${duMoisCommande}.`,
  "a-facturer": (duMoisCommande) =>
    `Son mois est terminé\u00a0: elle peut être facturée avec les commandes ${duMoisCommande}.`,
};

function Articles({ commande }: { commande: CommandeFordAdmin }) {
  const somme = sommeLignes(commande.lignes);
  const ecart =
    commande.lignes.length > 0 && Math.abs(somme - commande.total) >= 0.005;
  return (
    <div className="flex flex-col gap-4">
      {commande.lignes.length > 0 ? (
        <div className="overflow-hidden rounded-xl border bg-card">
          <table className="w-full table-fixed text-sm">
            <caption className="sr-only">Lignes de la commande</caption>
            <thead className="bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th
                  scope="col"
                  className="py-2 pr-2 pl-4 text-left font-medium"
                >
                  Référence
                </th>
                <th
                  scope="col"
                  className="w-12 px-2 py-2 text-right font-medium"
                >
                  <span aria-hidden="true">Qté</span>
                  <span className="sr-only">Quantité</span>
                </th>
                <th
                  scope="col"
                  className="w-24 px-2 py-2 text-right font-medium @md/panneau:w-28"
                >
                  Prix unitaire
                </th>
                <th
                  scope="col"
                  className="w-24 py-2 pr-4 pl-2 text-right font-medium @md/panneau:w-28"
                >
                  Montant
                </th>
              </tr>
            </thead>
            <tbody>
              {commande.lignes.map((ligne, index) => (
                <Fragment key={`${ligne.reference}-${index}`}>
                  <tr className="border-t">
                    <th
                      scope="row"
                      className="truncate py-2.5 pr-2 pl-4 text-left font-medium"
                    >
                      {ligne.reference}
                    </th>
                    <td className="px-2 py-2.5 text-right tabular-nums">
                      {ligne.quantite.toLocaleString("fr-FR")}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums">
                      {formaterMontant(ligne.prixUnitaire)}
                    </td>
                    <td className="py-2.5 pr-4 pl-2 text-right tabular-nums">
                      {formaterMontant(
                        arrondir(ligne.quantite * ligne.prixUnitaire),
                      )}
                    </td>
                  </tr>
                  {/* Sur toute la largeur : une clé peut en avoir beaucoup */}
                  {ligne.referencesFord.length > 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 pb-2.5 text-xs text-muted-foreground tabular-nums"
                      >
                        Réf. Ford&nbsp;: {ligne.referencesFord.join(", ")}
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed p-4 text-sm text-pretty text-muted-foreground">
          Le détail de cette commande n&apos;est pas disponible.
        </p>
      )}

      {/* Le total, sous les montants qu'il additionne ; un écart avec la
          somme des lignes est signalé */}
      <div className="flex flex-col gap-2 border-t pt-4">
        <div className="flex items-baseline justify-between gap-3 px-4">
          <p className="font-semibold">
            Total de la commande
            {commande.lignes.length > 0 ? (
              <span className="block text-sm font-normal text-muted-foreground">
                {pluriel(nombreCles(commande.lignes), "clé")}
              </span>
            ) : null}
          </p>
          <p className="text-xl font-semibold tracking-tight tabular-nums">
            {formaterMontant(commande.total)}
          </p>
        </div>
        {ecart ? (
          <p className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-sm text-pretty text-warning">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <span>
              La somme des lignes fait {formaterMontant(somme)}&nbsp;: elle ne
              correspond pas au total enregistré pour la commande.
            </span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Introuvable({
  titre,
  onFermer,
}: {
  titre: RefObject<HTMLHeadingElement | null>;
  onFermer: () => void;
}) {
  return (
    <>
      <SheetHeader className="flex-row items-start gap-3 border-b px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <SheetTitle
            ref={titre}
            tabIndex={-1}
            className="text-lg font-semibold outline-none"
          >
            Commande introuvable
          </SheetTitle>
          <SheetDescription>
            Ce lien ne mène à aucune commande FORD.
          </SheetDescription>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onFermer}
          className="-mt-1 -mr-2 shrink-0"
        >
          <X aria-hidden="true" />
          <span className="sr-only">Fermer</span>
        </Button>
      </SheetHeader>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <SearchX
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
        </span>
        <p className="max-w-sm text-sm text-pretty text-muted-foreground">
          Elle a peut-être été supprimée, ou l&apos;adresse est incomplète.
        </p>
        <Button type="button" variant="outline" onClick={onFermer}>
          Revenir à la liste
        </Button>
      </div>
    </>
  );
}
