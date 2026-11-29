"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowRight, RotateCw, SearchX, TriangleAlert, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { lireCommandesFacture } from "@/lib/admin/actionsFacturesFord";
import {
  arrondir,
  dateLongue,
  duMois,
  formaterMontant,
  memeCible,
  nomClient,
  pluriel,
  type Cible,
  type CommandeFacturee,
} from "@/lib/admin/affichageFacturesFord";
import type { FactureFord } from "@/lib/types/commande-ford";
import { cn } from "@/lib/utils";

type Affichage = {
  cible: Cible;
  // Chaque ouverture repart d'un contenu neuf
  ouverture: number;
  ouvert: boolean;
};

type Props = {
  cible: Cible;
  factures: FactureFord[];
  onFermer: () => void;
  // Le panneau a quitté la page (après son animation)
  onFerme: () => void;
};

// Le détail d'une facture, lu comme une facture : le client, les commandes
// et leurs lignes, les montants alignés, le total en évidence
export function PanneauFacture({ cible, factures, onFermer, onFerme }: Props) {
  const ouvert = cible !== null;
  // Pendant l'animation de fermeture, le panneau garde ce qu'il montrait
  const [affichage, setAffichage] = useState<Affichage>(() => ({
    cible,
    ouverture: 0,
    ouvert,
  }));
  if (
    ouvert !== affichage.ouvert ||
    (ouvert && !memeCible(cible, affichage.cible))
  ) {
    setAffichage({
      cible: cible ?? affichage.cible,
      ouverture: ouvert ? affichage.ouverture + 1 : affichage.ouverture,
      ouvert,
    });
  }
  const affichee = affichage.cible;
  const facture = affichee
    ? (factures.find((candidate) => candidate.id === affichee.id) ?? null)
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
        {affichee === null ? null : facture ? (
          <DetailFacture
            key={affichage.ouverture}
            facture={facture}
            titre={titre}
            onFermer={onFermer}
          />
        ) : (
          <Introuvable titre={titre} onFermer={onFermer} />
        )}
      </SheetContent>
    </Sheet>
  );
}

// Les commandes de la facture, lues à l'ouverture
type Lecture =
  | { etat: "lecture" }
  | { etat: "lue"; commandes: CommandeFacturee[] }
  | { etat: "erreur"; message: string };

type PropsDetail = {
  facture: FactureFord;
  titre: RefObject<HTMLHeadingElement | null>;
  onFermer: () => void;
};

function DetailFacture({ facture, titre, onFermer }: PropsDetail) {
  const [lecture, setLecture] = useState<Lecture>({ etat: "lecture" });
  const [essai, setEssai] = useState(0);
  const idFacture = facture.id;

  useEffect(() => {
    let abandonne = false;
    lireCommandesFacture(idFacture).then(
      (resultat) => {
        if (abandonne) return;
        setLecture(
          resultat.ok
            ? { etat: "lue", commandes: resultat.commandes }
            : { etat: "erreur", message: resultat.erreur },
        );
      },
      () => {
        if (abandonne) return;
        setLecture({
          etat: "erreur",
          message:
            "Les commandes de cette facture n'ont pas pu être lues. Vérifiez votre connexion, puis réessayez.",
        });
      },
    );
    return () => {
      abandonne = true;
    };
  }, [idFacture, essai]);

  function relire() {
    setLecture({ etat: "lecture" });
    setEssai((precedent) => precedent + 1);
  }

  return (
    <>
      <SheetHeader className="flex-row items-start gap-3 border-b px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <SheetTitle
            ref={titre}
            tabIndex={-1}
            className="text-lg font-semibold text-balance outline-none"
          >
            {nomClient(facture)}
          </SheetTitle>
          <SheetDescription>
            Facture {duMois(facture.periode)}, n°&nbsp;client{" "}
            <span className="font-medium text-foreground tabular-nums">
              {facture.numeroClient}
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
                  Montant de la facture
                </dt>
                <dd className="text-2xl font-semibold tracking-tight tabular-nums">
                  {formaterMontant(facture.montantTotal)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Commandes</dt>
                <dd className="font-medium tabular-nums">
                  {lecture.etat === "lue" ? (
                    lecture.commandes.length
                  ) : (
                    <>
                      <span aria-hidden="true">…</span>
                      <span className="sr-only">en cours de lecture</span>
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Créée le</dt>
                <dd className="font-medium">
                  {dateLongue(facture.createdAt) ?? "—"}
                </dd>
              </div>
            </dl>
            <Link
              href={`/admin/clients?client=${encodeURIComponent(facture.clientId)}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "self-start bg-card",
              )}
            >
              Voir la fiche du client
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <section
            aria-labelledby="facture-commandes"
            aria-busy={lecture.etat === "lecture" || undefined}
          >
            <h3 id="facture-commandes" className="mb-3 font-semibold">
              Commandes
            </h3>
            {lecture.etat === "lecture" ? (
              <ChargementCommandes />
            ) : lecture.etat === "erreur" ? (
              <div
                role="alert"
                className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-4"
              >
                <p className="text-sm text-pretty text-muted-foreground">
                  {lecture.message}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={relire}
                >
                  <RotateCw aria-hidden="true" />
                  Réessayer
                </Button>
              </div>
            ) : lecture.commandes.length === 0 ? (
              <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                Aucune commande n&apos;est rattachée à cette facture.
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {lecture.commandes.map((commande) => (
                  <Commande key={commande.id} commande={commande} />
                ))}
                <Total facture={facture} commandes={lecture.commandes} />
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function Commande({ commande }: { commande: CommandeFacturee }) {
  const date = dateLongue(commande.date);
  return (
    <article className="overflow-hidden rounded-xl border bg-card">
      <header className="flex items-baseline justify-between gap-3 border-b px-4 py-3">
        <h4 className="text-sm font-semibold">
          {date ? `Commande du ${date}` : "Commande"}
        </h4>
        <p className="text-sm font-semibold tabular-nums">
          {formaterMontant(commande.total)}
        </p>
      </header>
      {commande.lignes.length > 0 ? (
        <table className="w-full table-fixed text-sm">
          <caption className="sr-only">
            {date
              ? `Lignes de la commande du ${date}`
              : "Lignes de la commande"}
          </caption>
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="py-2 pr-2 pl-4 text-left font-medium">
                Référence
              </th>
              <th scope="col" className="w-12 px-2 py-2 text-right font-medium">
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
              <tr key={`${ligne.reference}-${index}`} className="border-t">
                <th
                  scope="row"
                  className="truncate py-2 pr-2 pl-4 text-left font-medium"
                >
                  {ligne.reference}
                </th>
                <td className="px-2 py-2 text-right tabular-nums">
                  {ligne.quantite}
                </td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {formaterMontant(ligne.prixUnitaire)}
                </td>
                <td className="py-2 pr-4 pl-2 text-right tabular-nums">
                  {formaterMontant(
                    arrondir(ligne.quantite * ligne.prixUnitaire),
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="px-4 py-3 text-sm text-muted-foreground">
          Le détail de cette commande n&apos;est pas disponible.
        </p>
      )}
    </article>
  );
}

// Le total de la facture, sous les montants qu'il additionne. Si la somme des
// commandes ne lui correspond pas, l'écart est signalé.
function Total({
  facture,
  commandes,
}: {
  facture: FactureFord;
  commandes: CommandeFacturee[];
}) {
  const somme = arrondir(
    commandes.reduce((total, commande) => total + commande.total, 0),
  );
  const ecart = Math.abs(somme - facture.montantTotal) >= 0.005;
  return (
    <div className="flex flex-col gap-2 border-t pt-4">
      <div className="flex items-baseline justify-between gap-3 px-4">
        <p className="font-semibold">
          Total de la facture
          <span className="block text-sm font-normal text-muted-foreground">
            {pluriel(commandes.length, "commande")}
          </span>
        </p>
        <p className="text-xl font-semibold tracking-tight tabular-nums">
          {formaterMontant(facture.montantTotal)}
        </p>
      </div>
      {ecart ? (
        <p className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-sm text-pretty text-warning">
          <TriangleAlert
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>
            La somme de ses commandes fait {formaterMontant(somme)}&nbsp;: elle
            ne correspond pas au montant enregistré sur la facture.
          </span>
        </p>
      ) : null}
    </div>
  );
}

function ChargementCommandes() {
  return (
    <div className="flex flex-col gap-4">
      <p className="sr-only">Lecture des commandes…</p>
      {[3, 2].map((lignes, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="overflow-hidden rounded-xl border bg-card"
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex flex-col gap-2.5 px-4 py-3">
            {Array.from({ length: lignes }, (_, ligne) => (
              <div
                key={ligne}
                className="flex items-center justify-between gap-4"
              >
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
      ))}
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
            Facture introuvable
          </SheetTitle>
          <SheetDescription>
            Ce lien ne mène à aucune facture FORD.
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
