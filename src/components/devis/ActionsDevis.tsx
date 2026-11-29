"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, ShieldCheck } from "lucide-react";
import { MessageErreur } from "@/components/commun/MessageErreur";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { creerSessionPaiementDevis, refuserDevis } from "@/lib/devis/actions";
import { estRedirection } from "@/lib/redirectionAction";
import { cn } from "@/lib/utils";

// Sur le bleu, l'anneau de focus bleu du site disparaîtrait : anneau blanc,
// séparé du bouton par un liseré de la couleur du fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Lien dans le texte, sur le bleu : soulignement discret, contour blanc au
// clavier.
const lienSurBleu =
  "rounded-sm font-semibold text-primary-foreground underline decoration-primary-foreground/40 underline-offset-4 transition-colors hover:decoration-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";

// Même retour au survol et à l'appui que les autres boutons du site.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// Espaces insécables : le numéro ne se coupe pas en fin de ligne
const TELEPHONE = CONTACT_BOUTIQUE.telephoneAffiche.replaceAll(" ", "\u00a0");
const MESSAGE_PAIEMENT = `La page de paiement n'a pas pu s'ouvrir. Réessayez dans un instant ; si le problème continue, appelez-nous au ${TELEPHONE}.`;
const MESSAGE_REFUS = `Le refus n'a pas pu être enregistré. Réessayez dans un instant, ou appelez-nous au ${TELEPHONE}.`;

type ActionsDevisProps = {
  demandeId: string;
  montant: number;
};

// Les deux décisions du client sur son devis : payer (redirection vers
// Stripe) ou refuser (après confirmation).
export function ActionsDevis({ demandeId, montant }: ActionsDevisProps) {
  const router = useRouter();

  const [paiementEnCours, lancerPaiement] = useTransition();
  // Vrai dès que Stripe s'ouvre : le bouton reste en attente jusqu'au départ
  // de la page, pour qu'un second clic ne crée pas une seconde session.
  const [redirection, setRedirection] = useState(false);
  const [erreurPaiement, setErreurPaiement] = useState<string | null>(null);

  const [confirmationOuverte, setConfirmationOuverte] = useState(false);
  const [refusEnCours, lancerRefus] = useTransition();
  // Vrai entre la réponse du serveur et l'arrivée de la page mise à jour
  const [refusEnregistre, setRefusEnregistre] = useState(false);
  const [erreurRefus, setErreurRefus] = useState<string | null>(null);

  const paiementOccupe = paiementEnCours || redirection;
  const refusOccupe = refusEnCours || refusEnregistre;

  // Retour arrière depuis Stripe : Safari et Firefox restaurent parfois la
  // page telle qu'on l'a quittée, bouton en attente compris.
  useEffect(() => {
    function auRetour(evenement: PageTransitionEvent) {
      if (evenement.persisted) setRedirection(false);
    }
    window.addEventListener("pageshow", auRetour);
    return () => window.removeEventListener("pageshow", auRetour);
  }, []);

  function payer() {
    if (paiementOccupe) return;
    setErreurPaiement(null);
    lancerPaiement(async () => {
      try {
        await creerSessionPaiementDevis(demandeId);
        // L'action a répondu sans rediriger : le paiement ne s'ouvrira pas
        setErreurPaiement(MESSAGE_PAIEMENT);
      } catch (erreur) {
        if (estRedirection(erreur)) {
          setRedirection(true);
          return;
        }
        setErreurPaiement(MESSAGE_PAIEMENT);
        // Le devis a pu changer entre-temps (délai dépassé, déjà payé) :
        // la page se met à jour s'il le faut.
        router.refresh();
      }
    });
  }

  function refuser() {
    if (refusOccupe) return;
    setErreurRefus(null);
    lancerRefus(async () => {
      try {
        const resultat = await refuserDevis(demandeId);
        if (!resultat.success) {
          setErreurRefus(MESSAGE_REFUS);
          return;
        }
        // La page revient avec le statut « refusee », et TitreDevis place le
        // focus sur son nouveau titre.
        setRefusEnregistre(true);
        router.refresh();
      } catch {
        setErreurRefus(MESSAGE_REFUS);
      }
    });
  }

  return (
    <>
      <Button
        variant="secondary"
        size="lg"
        aria-disabled={paiementOccupe || undefined}
        onClick={payer}
        className={cn(
          "mt-6 h-12 w-full cursor-pointer gap-2 px-5 text-base font-semibold aria-disabled:cursor-progress",
          focusSurBleu,
          !paiementOccupe && pression,
        )}
      >
        {paiementOccupe ? (
          <>
            <Spinner className="size-5" />
            Ouverture du paiement…
          </>
        ) : (
          <>
            <CreditCard aria-hidden="true" className="size-5" />
            Payer {formaterPrix(montant)} par carte
          </>
        )}
      </Button>

      {/* Fond blanc : l'encadré d'erreur du site reste lisible sur le bleu */}
      {erreurPaiement && (
        <div className="mt-3 rounded-md bg-card">
          <MessageErreur message={erreurPaiement} />
        </div>
      )}

      <p className="mt-3 flex gap-2 text-sm text-pretty text-primary-foreground/80">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Paiement sécurisé par Stripe&nbsp;: Cleacode ne voit jamais votre numéro
        de carte.
      </p>

      <AlertDialog
        open={confirmationOuverte}
        onOpenChange={(ouverte) => {
          // Pendant l'enregistrement du refus, la fenêtre reste ouverte
          if (refusOccupe) return;
          setConfirmationOuverte(ouverte);
          setErreurRefus(null);
        }}
      >
        <p className="mt-6 border-t border-primary-foreground/15 pt-5 text-sm text-pretty text-primary-foreground/80">
          Ce devis ne vous convient pas&nbsp;?{" "}
          {/* -my-3 py-3 : zone de clic de 44 px sans décaler le texte */}
          <AlertDialogTrigger
            className={cn("-my-3 cursor-pointer py-3", lienSurBleu)}
          >
            Refuser le devis
          </AlertDialogTrigger>
        </p>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Refuser ce devis&nbsp;?</AlertDialogTitle>
            <AlertDialogDescription>
              Nous ne fabriquerons pas votre clé, et ce devis de{" "}
              {formaterPrix(montant)} ne pourra plus être payé. Pour obtenir un
              double plus tard, il faudra faire une nouvelle demande.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <MessageErreur message={erreurRefus} />

          <AlertDialogFooter>
            <AlertDialogCancel
              aria-disabled={refusOccupe || undefined}
              className="cursor-pointer aria-disabled:cursor-not-allowed"
            >
              Garder le devis
            </AlertDialogCancel>
            {/* Rouge plein : le rouge doux du variant « destructive » n'atteint
                pas le contraste 4,5:1 sur le fond grisé du pied de fenêtre */}
            <AlertDialogAction
              variant="destructive"
              aria-disabled={refusOccupe || undefined}
              onClick={refuser}
              className="cursor-pointer gap-2 bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/40 aria-disabled:cursor-progress"
            >
              {refusOccupe && <Spinner className="size-4" />}
              {refusOccupe ? "Refus en cours…" : "Refuser le devis"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
