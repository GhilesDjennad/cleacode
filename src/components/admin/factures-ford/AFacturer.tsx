"use client";

import { useRouter } from "next/navigation";
import { startTransition, useRef, useState, useTransition } from "react";
import {
  CircleCheck,
  FilePlus2,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  duMois,
  formaterMontant,
  libellePeriode,
  majuscule,
  messageEchec,
  pluriel,
  type MoisAFacturer,
} from "@/lib/admin/affichageFacturesFord";
import { genererFacturesDuMois } from "@/lib/ford/actions";
import { cn } from "@/lib/utils";

type Props = {
  mois: MoisAFacturer[];
  // Les factures du mois viennent d'être créées (appelé dans la transition
  // qui relit la page)
  onGeneree: (periode: string) => void;
  // Où va le focus après la génération : le mois dans la liste, sinon le titre
  cibleApresGeneration: (periode: string) => HTMLElement | null;
};

type Demande = { mois: MoisAFacturer; ouverte: boolean };

// Les mois qui ont des commandes sans facture, et la génération de leurs
// factures : la confirmation annonce exactement ce qui sera créé
export function AFacturer({ mois, onGeneree, cibleApresGeneration }: Props) {
  const router = useRouter();
  const [demande, setDemande] = useState<Demande | null>(null);
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const reussie = useRef(false);

  function demander(choisi: MoisAFacturer) {
    reussie.current = false;
    setErreur(null);
    setDemande({ mois: choisi, ouverte: true });
  }

  function generer() {
    if (!demande || enCours) return;
    const { periode } = demande.mois;
    setErreur(null);
    demarrer(async () => {
      try {
        const resultat = await genererFacturesDuMois(periode);
        if (!resultat.success) {
          setErreur(
            messageEchec(
              resultat,
              "Les factures n'ont pas pu être générées. Réessayez dans un instant.",
            ),
          );
          return;
        }
        const nombre =
          "count" in resultat && typeof resultat.count === "number"
            ? resultat.count
            : null;
        toast.success(
          nombre === 0
            ? `Aucune commande à facturer pour ${libellePeriode(periode)}.`
            : nombre === null
              ? `Les factures ${duMois(periode)} sont créées.`
              : `${pluriel(nombre, "facture créée", "factures créées")} pour ${libellePeriode(periode)}.`,
        );
        reussie.current = true;
        // La fenêtre se ferme quand la page relue est là, pas avant
        startTransition(() => {
          router.refresh();
          setDemande((actuelle) =>
            actuelle ? { ...actuelle, ouverte: false } : actuelle,
          );
          onGeneree(periode);
        });
      } catch {
        setErreur(
          "La génération n'a pas abouti. Vérifiez votre connexion, puis réessayez.",
        );
      }
    });
  }

  if (mois.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground">
        <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
        Aucune commande FORD en attente de facture.
      </p>
    );
  }

  const choisi = demande?.mois;

  return (
    <section
      aria-labelledby="a-facturer-titre"
      className="@container/afacturer rounded-xl border bg-card shadow-xs"
    >
      <div className="border-b px-4 py-3 sm:px-5">
        <h2 id="a-facturer-titre" className="font-semibold">
          À facturer
        </h2>
        <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
          Les commandes FORD qui n&apos;ont pas encore de facture, mois par
          mois.
        </p>
      </div>
      <ul className="divide-y">
        {mois.map((ligne) => (
          <li
            key={ligne.periode}
            className="flex flex-col gap-3 px-4 py-3 sm:px-5 @xl/afacturer:flex-row @xl/afacturer:items-center"
          >
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-medium">
                {majuscule(libellePeriode(ligne.periode))}{" "}
                {ligne.enCours ? (
                  <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 text-xs font-medium text-muted-foreground">
                    En cours
                  </span>
                ) : null}
              </p>
              <p className="text-sm text-muted-foreground">
                {pluriel(ligne.commandes, "commande")} de{" "}
                {pluriel(ligne.clients, "client")}
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 @xl/afacturer:justify-end">
              <p className="font-semibold tabular-nums">
                {formaterMontant(ligne.montant)}
              </p>
              <Button
                variant={ligne.enCours ? "outline" : "default"}
                onClick={() => demander(ligne)}
                className="h-9 shrink-0"
              >
                <FilePlus2 aria-hidden="true" />
                Générer les factures
                <span className="sr-only"> {duMois(ligne.periode)}</span>
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <AlertDialog
        open={demande?.ouverte ?? false}
        onOpenChange={(ouvrir) => {
          if (!ouvrir && !enCours)
            setDemande((actuelle) =>
              actuelle ? { ...actuelle, ouverte: false } : actuelle,
            );
        }}
      >
        <AlertDialogContent
          // Après la génération, le bouton qui l'a lancée a disparu : le focus
          // va aux nouvelles factures
          finalFocus={() =>
            reussie.current && choisi
              ? (cibleApresGeneration(choisi.periode) ?? true)
              : true
          }
        >
          {choisi ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Générer les factures {duMois(choisi.periode)}&nbsp;?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Une facture par client&nbsp;:{" "}
                  {pluriel(choisi.clients, "facture")} pour{" "}
                  {pluriel(choisi.commandes, "commande")},{" "}
                  {formaterMontant(choisi.montant)} au total.
                </AlertDialogDescription>
              </AlertDialogHeader>
              {choisi.enCours ? (
                <p className="flex items-start gap-2 text-sm text-pretty text-warning">
                  <TriangleAlert
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Le mois n&apos;est pas terminé&nbsp;: les commandes passées
                    d&apos;ici la fin du mois ne seront pas sur ces factures.
                  </span>
                </p>
              ) : null}
              {erreur ? (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-pretty text-destructive"
                >
                  {erreur}
                </p>
              ) : null}
              <AlertDialogFooter>
                <AlertDialogCancel disabled={enCours}>
                  Annuler
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={generer}
                  aria-disabled={enCours || undefined}
                  className={cn(enCours && "cursor-wait")}
                >
                  {enCours ? (
                    <LoaderCircle
                      className="motion-safe:animate-spin"
                      aria-hidden="true"
                    />
                  ) : null}
                  {enCours
                    ? "Génération…"
                    : `Générer ${pluriel(choisi.clients, "facture")}`}
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          ) : null}
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
