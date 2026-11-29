import type { ReactNode } from "react";
import { CalendarClock, Navigation, Phone, Store } from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import { ActionsDevis } from "@/components/devis/ActionsDevis";
import { AideDevis } from "@/components/devis/AideDevis";
import { EtapesDevis } from "@/components/devis/EtapesDevis";
import { RecapitulatifDemande } from "@/components/devis/RecapitulatifDemande";
import { TitreDevis } from "@/components/devis/TitreDevis";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { DELAI_REFUS_AUTOMATIQUE_JOURS } from "@/lib/devis/delais";
import type { RecapitulatifDevis } from "@/lib/devis/recapitulatif";
import { dateLimitePaiement, etapesDuDevis } from "@/lib/devis/suivi";
import { cn } from "@/lib/utils";

// Sur le bleu, l'anneau de focus bleu du site disparaîtrait : anneau blanc,
// séparé du bouton par un liseré de la couleur du fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Même retour au survol et à l'appui que les autres boutons du site.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

const ITINERAIRE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `Cleacode, ${CONTACT_BOUTIQUE.adresse}`,
)}`;

type SuiviDevisProps = {
  id: string;
  prenom: string;
  statut: string;
  montant: number | null;
  // Dates ISO venues de la base
  demandeLe: string | null;
  devisEnvoyeLe: string | null;
  recapitulatif: RecapitulatifDevis | null;
};

type Contenu = {
  titre: string;
  intro: ReactNode;
  // Ce qui suit la frise : la décision, le retrait, la suite possible…
  suite?: ReactNode;
  // Titre du bloc d'aide (\u00a0 : espace insécable avant « ? »). Absent
  // quand la suite donne déjà le téléphone.
  aide?: string;
};

// Page de suivi d'une demande : le client y revient par le même lien à
// chaque étape. Composant serveur ; seuls le titre, les boutons et les
// photos passent au navigateur.
export function SuiviDevis(props: SuiviDevisProps) {
  const contenu = contenuSelonStatut(props);
  const { titre, intro, suite, aide } = contenu;
  // Pas de frise sur un devis qu'on ne peut pas afficher
  const etapes =
    contenu === INDISPONIBLE
      ? null
      : etapesDuDevis(props.statut, {
          demande: props.demandeLe,
          devis: props.devisEnvoyeLe,
        });

  return (
    <>
      <div className="max-w-2xl">
        <TitreDevis statut={props.statut}>{titre}</TitreDevis>
        <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
          {intro}
        </p>
        {etapes && <EtapesDevis etapes={etapes} />}
      </div>
      {suite}
      {aide && <AideDevis titre={aide} />}
    </>
  );
}

function contenuSelonStatut({
  id,
  prenom,
  statut,
  montant,
  devisEnvoyeLe,
  recapitulatif,
}: SuiviDevisProps): Contenu {
  switch (statut) {
    case "nouvelle":
      return {
        titre: "Nous préparons votre devis",
        intro: (
          <>
            Bonjour {prenom}, nous examinons les photos de votre clé. Vous
            recevrez le devis par e-mail&nbsp;: vous aurez alors{" "}
            {DELAI_REFUS_AUTOMATIQUE_JOURS}&nbsp;jours pour le payer en ligne ou
            le refuser, depuis cette page.
          </>
        ),
        aide: "Une question sur votre demande\u00a0?",
      };

    case "devis_envoye":
      // Sans montant, rien à payer : on tombe sur « pas disponible »
      if (!montant) break;
      return {
        titre: "Votre devis est prêt",
        intro: (
          <>
            Bonjour {prenom}, voici le prix pour reproduire votre clé. Dès le
            paiement, nous la fabriquons et vous prévenons par e-mail quand elle
            est prête.
          </>
        ),
        suite: (
          // Mobile : le montant et le bouton passent avant les photos
          <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
            <OffreDevis
              id={id}
              montant={montant}
              limite={dateLimitePaiement(devisEnvoyeLe)}
            />
            {recapitulatif && (
              <RecapitulatifDemande recapitulatif={recapitulatif} />
            )}
          </div>
        ),
        aide: "Une question avant de payer\u00a0?",
      };

    case "payee":
      return {
        titre: "Votre clé est en fabrication",
        intro: (
          <>
            Merci {prenom}, nous avons bien reçu votre paiement. Nous vous
            prévenons par e-mail dès que la clé est prête&nbsp;: inutile de
            passer à la boutique avant.
          </>
        ),
        aide: "Une question sur votre commande\u00a0?",
      };

    case "prete":
      return {
        titre: "Votre clé est prête",
        intro: (
          <>
            Bonjour {prenom}, vous pouvez venir la chercher à la boutique, aux
            heures d&apos;ouverture.
          </>
        ),
        suite: <RetraitBoutique />,
      };

    case "refusee":
      // Refusé par le client ou clos au bout du délai : la base ne fait pas
      // la différence, le texte non plus.
      return {
        titre: "Ce devis est clos",
        intro: (
          <>
            Il ne peut plus être payé&nbsp;: il a été refusé, ou son délai de{" "}
            {DELAI_REFUS_AUTOMATIQUE_JOURS}&nbsp;jours est passé. Pour faire
            reproduire votre clé, faites une nouvelle demande avec deux photos.
          </>
        ),
        suite: (
          <LienBouton
            href="/cle-classique"
            size="lg"
            className={cn("mt-8 h-11 w-full px-5 text-base sm:w-fit", pression)}
          >
            Faire une nouvelle demande
          </LienBouton>
        ),
        aide: "Une question sur ce devis\u00a0?",
      };

    case "remboursee":
      return {
        titre: "Votre paiement a été remboursé",
        intro: (
          <>
            Nous avons remboursé{" "}
            {montant ? formaterPrix(montant) : "votre paiement"} sur la carte
            utilisée pour payer. Selon votre banque, comptez 5 à 10&nbsp;jours
            ouvrés avant de le voir sur votre relevé.
          </>
        ),
        aide: "Une question sur ce remboursement\u00a0?",
      };
  }

  return INDISPONIBLE;
}

// Statut inconnu, ou devis envoyé sans montant
const INDISPONIBLE: Contenu = {
  titre: "Ce devis n'est pas disponible",
  intro: (
    <>
      Nous ne pouvons pas l&apos;afficher pour le moment. Appelez-nous ou
      écrivez-nous&nbsp;: nous vous dirons où en est votre demande.
    </>
  ),
  aide: "Nous contacter",
};

// La décision, réunie dans le bloc bleu : le prix, ce qu'il faut savoir
// avant de payer, puis les deux boutons.
function OffreDevis({
  id,
  montant,
  limite,
}: {
  id: string;
  montant: number;
  limite: string | null;
}) {
  return (
    <section
      aria-labelledby="titre-offre"
      className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm sm:p-8"
    >
      <h2 id="titre-offre" className="font-medium text-primary-foreground/80">
        Montant du devis
      </h2>
      <p className="mt-1 text-5xl font-bold tracking-tight">
        {formaterPrix(montant)}
      </p>

      <ul role="list" className="mt-5 space-y-2 text-pretty">
        {limite && (
          <li className="flex gap-2.5">
            <CalendarClock
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-primary-foreground/70"
            />
            <span>Valable jusqu&apos;au {limite}</span>
          </li>
        )}
        <li className="flex gap-2.5">
          <Store
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary-foreground/70"
          />
          <span>À retirer à la boutique, {CONTACT_BOUTIQUE.adresse}</span>
        </li>
      </ul>

      <ActionsDevis demandeId={id} montant={montant} />
    </section>
  );
}

// Clé prête : où venir, si la boutique est ouverte maintenant, comment y
// aller. Le téléphone y figure, le bloc d'aide n'est donc pas répété.
function RetraitBoutique() {
  return (
    <section
      aria-labelledby="titre-retrait"
      className="mt-10 max-w-2xl rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm sm:p-8"
    >
      <h2 id="titre-retrait" className="font-medium text-primary-foreground/80">
        Où retirer votre clé
      </h2>
      {/* Une ligne pour la rue, une pour la ville */}
      <address className="mt-2 text-2xl font-semibold not-italic sm:text-3xl">
        {CONTACT_BOUTIQUE.adresse.split(", ").map((ligne) => (
          <span key={ligne} className="block">
            {ligne}
          </span>
        ))}
      </address>
      {/* Hauteur réservée : le statut n'apparaît qu'après le chargement */}
      <div className="mt-4 min-h-7">
        <StatutOuverture />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <LienBouton
          href={ITINERAIRE}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
          size="lg"
          className={cn("h-11 gap-2 px-5 text-base", focusSurBleu, pression)}
        >
          <Navigation aria-hidden="true" className="size-4" />
          Itinéraire
          <span className="sr-only"> (nouvel onglet)</span>
        </LienBouton>
        <LienBouton
          href={`tel:${CONTACT_BOUTIQUE.telephone}`}
          variant="ghost"
          size="lg"
          className={cn(
            "h-11 gap-2 border-primary-foreground/30 px-5 text-base text-primary-foreground tabular-nums hover:bg-primary-foreground/10 hover:text-primary-foreground",
            focusSurBleu,
            pression,
          )}
        >
          <Phone aria-hidden="true" className="size-4" />
          {CONTACT_BOUTIQUE.telephoneAffiche}
        </LienBouton>
      </div>
    </section>
  );
}
