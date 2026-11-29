import Link from "next/link";
import { Mail } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { LienBouton } from "@/components/commun/LienBouton";
import {
  AVANTAGES_PRO as AVANTAGES,
  HREF_DEMANDE_ACCES as HREF_DEMANDE,
} from "@/lib/acces-pro/offrePro";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

// Connexion des clients pro : numéro client et mot de passe.
const HREF_CONNEXION = "/acces-pro/login";

type Etape = {
  titre: string;
  detail: string;
};

// L'accès se fait sur invitation, sans inscription libre : les étapes suivent
// le parcours réel, de la demande à la première connexion.
const ETAPES: Etape[] = [
  {
    titre: "Vous nous contactez",
    detail: "Indiquez votre société, votre activité et votre adresse.",
  },
  {
    titre: "Nous créons votre compte",
    detail: "Vous recevez votre numéro client et une invitation par e-mail.",
  },
  {
    titre: "Vous choisissez votre mot de passe",
    detail: "Depuis le lien reçu dans l'invitation.",
  },
];

// Sur le bleu, l'anneau de focus bleu du site disparaîtrait : anneau blanc,
// séparé du bouton par un liseré de la couleur du fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Liens dans le texte, sur le bleu : soulignement discret, contour blanc au
// clavier.
const lienSurBleu =
  "rounded-sm font-semibold text-primary-foreground underline decoration-primary-foreground/40 underline-offset-4 transition-colors hover:decoration-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";

// Même retour au survol et à l'appui que le bouton principal du Hero.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

function ListeAvantages() {
  return (
    <ul role="list" className="mt-6 space-y-4">
      {AVANTAGES.map(({ icone: Icone, titre, detail }) => (
        <li key={titre} className="flex gap-4">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10"
          >
            <Icone className="size-5" />
          </span>
          <div>
            <p className="font-semibold">{titre}</p>
            <p className="text-pretty text-primary-foreground/75">{detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ParcoursAcces() {
  return (
    <div className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-5 sm:p-8">
      <h3 className="text-lg font-semibold text-balance">
        Comment obtenir votre accès
      </h3>
      <ol role="list" className="mt-6 space-y-6">
        {ETAPES.map(({ titre, detail }, i) => (
          <li key={titre} className="relative flex gap-4">
            {/* Trait vers la pastille suivante, avec 8 px d'air de chaque côté */}
            {i < ETAPES.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-10 -bottom-4 left-4 w-px -translate-x-1/2 bg-primary-foreground/25"
              />
            )}
            {/* Le numéro est déjà annoncé par la liste ordonnée */}
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary-foreground/40 text-sm font-semibold tabular-nums"
            >
              {i + 1}
            </span>
            <div className="pt-1">
              <p className="font-semibold text-balance">{titre}</p>
              <p className="mt-1 text-pretty text-primary-foreground/75">
                {detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 flex flex-wrap gap-x-2 gap-y-1 border-t border-primary-foreground/15 pt-5 text-balance text-primary-foreground/75 sm:mt-8">
        Vous avez déjà votre numéro client&nbsp;?
        <Link href={HREF_CONNEXION} className={lienSurBleu}>
          Se connecter à l&apos;espace pro
        </Link>
      </p>
    </div>
  );
}

export function ProAccess() {
  return (
    <Bande
      fond="marque"
      titreId="acces-pro-titre"
      className="grid gap-8 sm:gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16"
    >
      <div>
        <h2
          id="acces-pro-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Vous êtes un professionnel&nbsp;?
        </h2>
        <p className="mt-3 max-w-xl text-pretty text-primary-foreground/85 sm:text-lg">
          Un compte pro vous permet de commander en ligne aux conditions
          professionnelles&nbsp;:
        </p>
        <ListeAvantages />

        {/* Le téléphone passe sous le bouton plutôt que de se tasser à côté */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
          <LienBouton
            href={HREF_DEMANDE}
            variant="secondary"
            size="lg"
            className={cn(
              "h-11 w-full px-5 has-data-[icon=inline-start]:pl-4.5 sm:w-auto md:text-base",
              focusSurBleu,
              pression,
            )}
          >
            <Mail aria-hidden="true" data-icon="inline-start" />
            Demander un accès par e-mail
          </LienBouton>
          <p className="text-primary-foreground/75">
            ou appelez le{" "}
            <a
              href={`tel:${telephone}`}
              className={cn("whitespace-nowrap tabular-nums", lienSurBleu)}
            >
              {telephoneAffiche}
            </a>
          </p>
        </div>
      </div>

      <ParcoursAcces />
    </Bande>
  );
}
