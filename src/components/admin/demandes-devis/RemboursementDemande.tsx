"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { CircleAlert, LoaderCircle, RotateCcw } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  formaterMontant,
  montantSaisi,
  resteRemboursable,
  verifierMontant,
  type DemandeAdmin,
} from "@/lib/admin/affichageDemandes";
import { rembourserDevis } from "@/lib/devis/actions";

// Le montant proposé est tout ce qui reste à rembourser ; on le baisse pour un
// remboursement partiel. Le bouton annonce le montant exact : un remboursement
// ne s'annule pas.
export function RemboursementDemande({ demande }: { demande: DemandeAdmin }) {
  const router = useRouter();
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);
  const reste = resteRemboursable(demande);
  const [ouverte, setOuverte] = useState(false);
  const [saisie, setSaisie] = useState(() => montantSaisi(reste));
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const client = `${demande.prenom} ${demande.nom}`;
  const apercu = verifierMontant(saisie, reste, "");

  function ouvrir(etat: boolean) {
    if (enCours) return;
    setOuverte(etat);
    // Chaque ouverture repart de ce qui reste à rembourser
    if (etat) {
      setSaisie(montantSaisi(reste));
      setErreur(null);
    }
  }

  function rembourser(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (enCours) return;
    const verification = verifierMontant(
      saisie,
      reste,
      "Indiquez le montant à rembourser.",
    );
    if (!verification.ok) {
      setErreur(verification.erreur);
      champ.current?.focus();
      return;
    }
    const { montant } = verification;
    setErreur(null);
    demarrer(async () => {
      try {
        const resultat = await rembourserDevis(demande.id, montant);
        if (!resultat.success) {
          setErreur(
            resultat.message ??
              "Le remboursement n'a pas abouti. Réessayez dans un instant.",
          );
          return;
        }
        const rendu = formaterMontant(resultat.montant ?? montant);
        // En totalité : tout ce qui a été rendu, pas seulement cette fois
        toast.success(
          resultat.remboursementTotal
            ? `Demande remboursée en totalité : ${formaterMontant(demande.montantDevis ?? montant)} rendus à ${client}.`
            : `Remboursement effectué : ${rendu} rendus à ${client}.`,
        );
        setOuverte(false);
        // Le panneau reste ouvert et se met à jour : montants, historique
        router.refresh();
      } catch {
        // La réponse a pu se perdre après le remboursement : on ne relance pas
        // à l'aveugle
        setErreur(
          "Le serveur n'a pas répondu. Actualisez la page pour voir si le remboursement a été fait avant de réessayer.",
        );
      }
    });
  }

  return (
    <Dialog open={ouverte} onOpenChange={ouvrir}>
      <DialogTrigger
        render={
          <Button variant="outline" className="h-10 w-full px-4 sm:w-auto" />
        }
      >
        <RotateCcw aria-hidden="true" />
        Rembourser…
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        initialFocus={champ}
        className="sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Rembourser {client}</DialogTitle>
          <DialogDescription>
            Le client est remboursé sur son moyen de paiement. Un remboursement
            ne peut pas être annulé.
          </DialogDescription>
        </DialogHeader>

        <form id={`${id}-formulaire`} onSubmit={rembourser} noValidate>
          <label htmlFor={id} className="text-sm font-medium">
            Montant à rembourser<span className="sr-only"> en euros</span>
          </label>
          <div className="relative mt-2">
            <Input
              ref={champ}
              id={id}
              value={saisie}
              onChange={(evenement) => {
                setSaisie(evenement.target.value);
                if (erreur) setErreur(null);
              }}
              inputMode="decimal"
              autoComplete="off"
              aria-invalid={erreur ? true : undefined}
              aria-describedby={`${id}-aide${erreur ? ` ${id}-erreur` : ""}`}
              className="h-10 pr-8 text-right text-base tabular-nums md:text-base"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
            >
              €
            </span>
          </div>
          <p
            id={`${id}-aide`}
            className="mt-2 text-sm text-pretty text-muted-foreground tabular-nums"
          >
            {demande.montantRembourse > 0
              ? `Jusqu'à ${formaterMontant(reste)}\u00a0: ${formaterMontant(demande.montantRembourse)} déjà remboursés sur ${formaterMontant(demande.montantDevis ?? 0)} payés.`
              : `Jusqu'à ${formaterMontant(reste)}, le montant payé.`}
          </p>
          {erreur ? (
            <p
              id={`${id}-erreur`}
              role="alert"
              className="mt-2 flex items-start gap-1.5 text-sm text-destructive"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {erreur}
            </p>
          ) : null}
        </form>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />} disabled={enCours}>
            Annuler
          </DialogClose>
          <Button
            type="submit"
            form={`${id}-formulaire`}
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
            {apercu.ok
              ? `Rembourser ${formaterMontant(apercu.montant)}`
              : "Rembourser"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
