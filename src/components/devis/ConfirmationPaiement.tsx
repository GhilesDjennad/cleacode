import { CircleCheck, CreditCard, KeyRound, Store } from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import { AideDevis } from "@/components/devis/AideDevis";
import { AttentePaiement } from "@/components/devis/AttentePaiement";
import { EtapesDevis } from "@/components/devis/EtapesDevis";
import { TitreDevis } from "@/components/devis/TitreDevis";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { etapesDuDevis } from "@/lib/devis/suivi";
import { cn } from "@/lib/utils";

// Sur le bleu, l'anneau de focus bleu du site disparaîtrait : anneau blanc,
// séparé du bouton par un liseré de la couleur du fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Même retour au survol et à l'appui que les autres boutons du site.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

type ConfirmationPaiementProps = {
  id: string;
  prenom: string;
  // « payee » : paiement enregistré. « devis_envoye » : Stripe n'a pas
  // encore prévenu le site.
  statut: string;
  montant: number | null;
  // Dates ISO venues de la base
  demandeLe: string | null;
  devisEnvoyeLe: string | null;
};

// Retour de Stripe après le paiement. Composant serveur : seuls le titre et
// l'attente de confirmation passent au navigateur.
export function ConfirmationPaiement({
  id,
  prenom,
  statut,
  montant,
  demandeLe,
  devisEnvoyeLe,
}: ConfirmationPaiementProps) {
  const recu = statut === "payee";
  const prix = montant ? formaterPrix(montant) : null;
  const etapes = recu
    ? etapesDuDevis(statut, { demande: demandeLe, devis: devisEnvoyeLe })
    : null;

  // TitreDevis garde la même place dans les deux cas : quand la confirmation
  // arrive, il reconnaît le changement de statut et y place le focus.
  return (
    <div className="max-w-2xl">
      {recu && (
        <span
          aria-hidden="true"
          className="mb-5 flex size-12 items-center justify-center rounded-full bg-success/10 text-success"
        >
          <CircleCheck className="size-6" />
        </span>
      )}
      <TitreDevis statut={statut}>
        {recu ? "Paiement reçu" : "Nous confirmons votre paiement"}
      </TitreDevis>
      <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
        {recu ? (
          <>
            Merci {prenom}&nbsp;! Nous lançons la fabrication de votre clé et
            vous écrirons dès qu&apos;elle sera prête&nbsp;: vous pouvez fermer
            cette page.
          </>
        ) : (
          <>
            Merci {prenom}&nbsp;! Stripe nous transmet la confirmation de votre
            paiement{prix && <> de {prix}</>}&nbsp;: cela prend en général
            quelques secondes.
          </>
        )}
      </p>

      {recu ? (
        <>
          {etapes && <EtapesDevis etapes={etapes} />}
          <RecuPaiement id={id} prix={prix} />
        </>
      ) : (
        <AttentePaiement />
      )}

      <AideDevis
        titre={
          recu
            ? "Une question sur votre commande ?"
            : "Une question sur votre paiement ?"
        }
      />
    </div>
  );
}

// Le reçu, dans le bloc bleu qui portait le bouton « Payer » sur la page du
// devis : ce qui a été payé, comment, et où retirer la clé.
function RecuPaiement({ id, prix }: { id: string; prix: string | null }) {
  return (
    <section
      aria-labelledby="titre-recu"
      className="mt-10 rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm sm:p-8"
    >
      <h2 id="titre-recu" className="font-medium text-primary-foreground/80">
        Montant payé
      </h2>
      {prix && <p className="mt-1 text-5xl font-bold tracking-tight">{prix}</p>}

      <ul role="list" className="mt-5 space-y-2 text-pretty">
        <li className="flex gap-2.5">
          <KeyRound
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary-foreground/70"
          />
          <span>Reproduction de votre clé classique</span>
        </li>
        <li className="flex gap-2.5">
          <CreditCard
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary-foreground/70"
          />
          <span>Payé par carte, via Stripe</span>
        </li>
        <li className="flex gap-2.5">
          <Store
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary-foreground/70"
          />
          <span>À retirer à la boutique, {CONTACT_BOUTIQUE.adresse}</span>
        </li>
      </ul>

      <div className="mt-6 border-t border-primary-foreground/15 pt-6">
        <LienBouton
          href={`/devis/${id}`}
          variant="secondary"
          size="lg"
          className={cn(
            "h-11 w-full px-5 text-base sm:w-fit",
            focusSurBleu,
            pression,
          )}
        >
          Suivre ma demande
        </LienBouton>
        <p className="mt-3 text-sm text-pretty text-primary-foreground/80">
          Vous retrouverez aussi ce suivi avec le lien de l&apos;e-mail du
          devis.
        </p>
      </div>
    </section>
  );
}
