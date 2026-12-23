"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { CircleAlert, LoaderCircle, Send } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  formaterMontant,
  verifierMontant,
  type DemandeAdmin,
} from "@/lib/admin/affichageDemandes";
import { envoyerDevis } from "@/lib/devis/actions";
import { MONTANT_DEVIS_MAX } from "@/lib/validation";

type Props = {
  demande: DemandeAdmin;
  // Le devis est parti : le panneau se ferme, la liste est relue
  onEnvoye: () => void;
};

// Le bas du panneau d'une demande à chiffrer : le montant, toujours visible
// pendant qu'on regarde les photos. L'envoi est confirmé avec le montant et
// l'adresse du client : un devis envoyé ne se modifie plus.
export function EnvoiDevis({ demande, onEnvoye }: Props) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);
  const [saisie, setSaisie] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  // Le montant reste affiché pendant la fermeture de la confirmation
  const [confirmation, setConfirmation] = useState({
    ouverte: false,
    montant: 0,
  });
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const client = `${demande.prenom} ${demande.nom}`;

  function verifier(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const verification = verifierMontant(
      saisie,
      MONTANT_DEVIS_MAX,
      "Indiquez le montant du devis.",
    );
    if (!verification.ok) {
      setErreur(verification.erreur);
      champ.current?.focus();
      return;
    }
    setErreur(null);
    setErreurEnvoi(null);
    setConfirmation({ ouverte: true, montant: verification.montant });
  }

  function envoyer() {
    if (enCours) return;
    const { montant } = confirmation;
    setErreurEnvoi(null);
    demarrer(async () => {
      try {
        const resultat = await envoyerDevis(demande.id, montant);
        if (!resultat.success) {
          setErreurEnvoi(
            resultat.message ??
              "Le devis n'a pas pu être envoyé. Réessayez dans un instant.",
          );
          return;
        }
        // Un message malgré la réussite : l'e-mail n'est pas parti
        if (resultat.message) toast.warning(resultat.message);
        else
          toast.success(
            `Devis de ${formaterMontant(montant)} envoyé à ${client}.`,
          );
        setConfirmation((actuelle) => ({ ...actuelle, ouverte: false }));
        onEnvoye();
      } catch {
        setErreurEnvoi(
          "Le serveur n'a pas répondu. Vérifiez la connexion, puis réessayez.",
        );
      }
    });
  }

  return (
    <>
      <form
        onSubmit={verifier}
        noValidate
        className="border-t bg-card px-5 py-4 sm:px-6"
      >
        <label htmlFor={id} className="text-sm font-medium">
          Montant du devis<span className="sr-only"> en euros</span>
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <div className="relative sm:w-40">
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
              placeholder="0,00"
              aria-invalid={erreur ? true : undefined}
              aria-describedby={`${id}-aide`}
              className="h-10 pr-8 text-right text-base tabular-nums md:text-base"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
            >
              €
            </span>
          </div>
          <Button type="submit" className="h-10 px-4">
            <Send aria-hidden="true" />
            Envoyer le devis…
          </Button>
        </div>
        {erreur ? (
          <p
            key="erreur"
            id={`${id}-aide`}
            role="alert"
            className="mt-2 flex items-start gap-1.5 text-sm text-destructive"
          >
            <CircleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {erreur}
          </p>
        ) : (
          <p
            key="aide"
            id={`${id}-aide`}
            className="mt-2 text-sm text-pretty text-muted-foreground"
          >
            Le client le reçoit par e-mail et le paie en ligne.
          </p>
        )}
      </form>

      <AlertDialog
        open={confirmation.ouverte}
        onOpenChange={(ouvrir) => {
          if (!ouvrir && !enCours)
            setConfirmation((actuelle) => ({ ...actuelle, ouverte: false }));
        }}
      >
        <AlertDialogContent finalFocus={champ}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Envoyer un devis de {formaterMontant(confirmation.montant)}&nbsp;?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {client} le recevra par e-mail à {demande.email}, avec un lien
              pour le payer en ligne ou le refuser. Une fois envoyé, le devis ne
              peut plus être modifié.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {erreurEnvoi ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {erreurEnvoi}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={enCours}>
              Modifier le montant
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={envoyer}
              aria-disabled={enCours || undefined}
            >
              {enCours ? (
                <LoaderCircle
                  className="motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Send aria-hidden="true" />
              )}
              Envoyer le devis
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
