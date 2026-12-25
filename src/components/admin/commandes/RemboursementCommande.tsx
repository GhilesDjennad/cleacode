"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { LoaderCircle, Minus, Plus, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  formaterMontant,
  identiteLigne,
  montantRembourse,
  quantitesRemboursees,
} from "@/lib/admin/affichageCommandes";
import { rembourserCommande } from "@/lib/commandes/actions";
import type {
  Commande,
  LigneCommande,
  Remboursement,
} from "@/lib/types/commande";

type Props = { commande: Commande; remboursements: Remboursement[] };

// Choix des exemplaires à rembourser. Le bouton de confirmation annonce le
// montant exact : un remboursement ne s'annule pas.
export function RemboursementCommande({ commande, remboursements }: Props) {
  const router = useRouter();
  const id = useId();
  const [ouverte, setOuverte] = useState(false);
  const [selection, setSelection] = useState<Record<string, number>>({});
  const [enCours, demarrer] = useTransition();

  const client = `${commande.prenom} ${commande.nom}`;
  const deja = quantitesRemboursees(remboursements);
  const restant = (ligne: LigneCommande) =>
    ligne.quantite - (deja[ligne.id] ?? 0);
  const lignes = commande.lignes.filter((ligne) => restant(ligne) > 0);
  const choisies = lignes.flatMap((ligne) => {
    const quantite = selection[ligne.id] ?? 0;
    return quantite > 0 ? [{ ligneId: ligne.id, quantite }] : [];
  });
  const montant = lignes.reduce(
    (somme, ligne) =>
      somme +
      montantRembourse(ligne, deja[ligne.id] ?? 0, selection[ligne.id] ?? 0),
    0,
  );

  function ouvrir(etat: boolean) {
    if (enCours) return;
    setOuverte(etat);
    // Chaque ouverture repart de zéro
    if (etat) setSelection({});
  }

  function changer(ligne: LigneCommande, ecart: number) {
    setSelection((actuelle) => ({
      ...actuelle,
      [ligne.id]: Math.min(
        restant(ligne),
        Math.max(0, (actuelle[ligne.id] ?? 0) + ecart),
      ),
    }));
  }

  function toutChoisir() {
    setSelection(
      Object.fromEntries(lignes.map((ligne) => [ligne.id, restant(ligne)])),
    );
  }

  function confirmer() {
    if (enCours || choisies.length === 0) return;
    demarrer(async () => {
      const resultat = await rembourserCommande(commande.id, choisies);
      if (!resultat.success) {
        toast.error(
          resultat.message ??
            "Le remboursement n'a pas abouti. Réessayez dans un instant.",
        );
        return;
      }
      const rendu = formaterMontant(resultat.montant ?? montant);
      // En totalité : tout ce qui a été rendu, pas seulement cette fois
      toast.success(
        resultat.remboursementTotal
          ? `Commande remboursée en totalité : ${formaterMontant(commande.total)} rendus à ${client}.`
          : `Remboursement effectué : ${rendu} rendus à ${client}.`,
      );
      setOuverte(false);
      // Le panneau reste ouvert et se met à jour : historique, reste encaissé
      router.refresh();
    });
  }

  return (
    <Dialog open={ouverte} onOpenChange={ouvrir}>
      <DialogTrigger render={<Button variant="outline" />}>
        <RotateCcw aria-hidden="true" />
        Rembourser…
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Rembourser des articles</DialogTitle>
          <DialogDescription>
            Choisissez combien d&apos;exemplaires rembourser. Le client est
            remboursé sur son moyen de paiement ; un remboursement ne peut pas
            être annulé.
          </DialogDescription>
        </DialogHeader>

        <ul className="flex flex-col divide-y">
          {lignes.map((ligne) => {
            const disponibles = restant(ligne);
            const choisie = selection[ligne.id] ?? 0;
            const supplement = ligne.supplement ?? 0;
            const idLigne = `${id}-${ligne.id}`;
            return (
              <li
                key={ligne.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0"
              >
                <div className="min-w-0">
                  <p id={idLigne} className="font-medium text-pretty">
                    {ligne.libelle}
                    <span className="block text-sm font-normal text-muted-foreground">
                      {identiteLigne(ligne)}
                    </span>
                  </p>
                  <p className="text-muted-foreground tabular-nums">
                    {disponibles} sur {ligne.quantite} remboursable
                    {disponibles > 1 ? "s" : ""} · {formaterMontant(ligne.prix)}{" "}
                    l&apos;unité
                  </p>
                  {supplement > 0 ? (
                    <p className="mt-0.5 text-xs text-pretty text-muted-foreground">
                      Le supplément sans carte ({formaterMontant(supplement)})
                      est rendu avec le dernier exemplaire.
                    </p>
                  ) : null}
                </div>
                <div
                  role="group"
                  aria-labelledby={idLigne}
                  className="flex shrink-0 items-center gap-1"
                >
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-disabled={choisie <= 0 || undefined}
                    onClick={() => changer(ligne, -1)}
                    className="aria-disabled:opacity-50"
                  >
                    <Minus aria-hidden="true" />
                    <span className="sr-only">Un exemplaire de moins</span>
                  </Button>
                  <output
                    aria-live="polite"
                    className="w-8 text-center font-medium tabular-nums"
                  >
                    {choisie}
                  </output>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-disabled={choisie >= disponibles || undefined}
                    onClick={() => changer(ligne, 1)}
                    className="aria-disabled:opacity-50"
                  >
                    <Plus aria-hidden="true" />
                    <span className="sr-only">Un exemplaire de plus</span>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <Button variant="link" onClick={toutChoisir} className="h-auto px-0">
            Tout sélectionner
          </Button>
          <p className="font-semibold tabular-nums">
            À rembourser&nbsp;: {formaterMontant(montant)}
          </p>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />} disabled={enCours}>
            Annuler
          </DialogClose>
          <Button
            onClick={confirmer}
            disabled={choisies.length === 0}
            aria-disabled={enCours || undefined}
          >
            {enCours ? (
              <LoaderCircle
                className="motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <RotateCcw aria-hidden="true" />
            )}
            {choisies.length > 0
              ? `Rembourser ${formaterMontant(montant)}`
              : "Rembourser"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
