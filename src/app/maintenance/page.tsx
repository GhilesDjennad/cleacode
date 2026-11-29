import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { Mail, MapPin, Navigation, Phone } from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

// Page servie pendant une maintenance du site. Page serveur, rendue au build :
// du HTML statique, sans animation. Seul le statut d'ouverture s'exécute dans
// le navigateur.

export const metadata: Metadata = {
  title: "Site en maintenance - Cleacode",
  description:
    "Le site Cleacode est en cours de mise à jour. La boutique reste joignable par téléphone et vous accueille aux heures d'ouverture.",
};

const { adresse, telephone, telephoneAffiche, email } = CONTACT_BOUTIQUE;

// Itinéraire Google Maps depuis la position du visiteur, comme dans la
// section Contact de l'accueil.
const URL_ITINERAIRE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Cleacode, ${adresse}`)}`;

// Anneau blanc décalé sur le bleu : visible autour des liens comme sur le fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

const lienSurBleu = cn(
  "rounded-sm underline decoration-primary-foreground/40 underline-offset-4 transition-colors outline-none hover:decoration-primary-foreground",
  focusSurBleu,
);

// Heure de retour, facultative : variable d'environnement MAINTENANCE_RETOUR,
// écrite pour suivre « Il sera de nouveau en ligne… » (par exemple « vers 15 h »
// ou « lundi à 9 h »). Lue au build : la changer demande un redéploiement,
// comme l'activation de la maintenance elle-même.
function lireRetour() {
  const texte = process.env.MAINTENANCE_RETOUR?.trim();
  return texte ? texte.slice(0, 80) : null;
}

export default function MaintenancePage() {
  const retour = lireRetour();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-6 pt-8 sm:px-10 sm:pt-10">
        <div className="mx-auto w-full max-w-5xl">
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt="Cleacode"
            width={200}
            height={44}
            loading="eager"
            className="h-auto w-40 sm:w-44"
          />
        </div>
      </header>

      <main className="flex flex-1 items-center px-6 py-12 sm:px-10 sm:py-16">
        <div className="mx-auto grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-xl">
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              Le site est en maintenance
            </h1>
            <p className="mt-5 text-lg text-pretty">
              Nous mettons le site à jour. Il sera de nouveau en ligne{" "}
              {retour ?? "dans peu de temps"}.
            </p>
            <p className="mt-4 text-pretty text-muted-foreground">
              Rien n&apos;est perdu&nbsp;: vos commandes et vos demandes de
              devis déjà envoyées sont bien enregistrées, et votre panier vous
              attend.
            </p>
          </div>

          {/* Le bloc bleu, comme sur les autres pages du site : le recours.
              Le site est coupé, pas la boutique. */}
          <section
            aria-labelledby="titre-boutique"
            className="rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8"
          >
            <h2
              id="titre-boutique"
              className="text-xl font-semibold tracking-tight text-balance sm:text-2xl"
            >
              Besoin d&apos;une clé d&apos;ici là&nbsp;?
            </h2>
            <p className="mt-2 text-pretty text-primary-foreground/80">
              La boutique, elle, reste joignable&nbsp;: appelez-nous, ou passez
              nous voir.
            </p>

            <div className="mt-6 flex flex-col items-start gap-3">
              <LienBouton
                href={`tel:${telephone}`}
                variant="secondary"
                size="lg"
                className={cn(
                  "h-12 w-full gap-2 px-6 text-base tabular-nums has-data-[icon=inline-start]:pl-5 sm:w-auto",
                  focusSurBleu,
                  pression,
                )}
              >
                <Phone aria-hidden="true" data-icon="inline-start" />
                <span className="sr-only">Appeler le </span>
                {telephoneAffiche}
              </LienBouton>
              {/* Statut calculé dans le navigateur : sa hauteur est réservée
                  pour que rien ne saute à son arrivée. */}
              <div className="min-h-7">
                <StatutOuverture />
              </div>
            </div>

            <dl className="mt-6 space-y-5 border-t border-primary-foreground/15 pt-6">
              <Ligne icone={MapPin} titre="Adresse">
                <p>
                  {adresse.split(", ").map((ligne) => (
                    <span key={ligne} className="block">
                      {ligne}
                    </span>
                  ))}
                </p>
                <a
                  href={URL_ITINERAIRE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "mt-1.5 inline-flex items-center gap-1.5 font-medium",
                    lienSurBleu,
                  )}
                >
                  <Navigation aria-hidden="true" className="size-4" />
                  Itinéraire
                  <span className="sr-only">
                    {" "}
                    (s&apos;ouvre dans un nouvel onglet)
                  </span>
                </a>
              </Ligne>
              <Ligne icone={Mail} titre="E-mail">
                {/* Peut se couper n'importe où si la place manque, plutôt
                    que de déborder sur un très petit écran. */}
                <a
                  href={`mailto:${email}`}
                  className={cn("wrap-anywhere", lienSurBleu)}
                >
                  {email}
                </a>
              </Ligne>
            </dl>
          </section>
        </div>
      </main>
    </div>
  );
}

type LigneProps = {
  icone: LucideIcon;
  titre: string;
  children: ReactNode;
};

// L'icône est rangée dans le <dt> (seuls <dt> et <dd> sont permis dans un
// groupe de <dl>) puis placée dans la marge gauche.
function Ligne({ icone: Icone, titre, children }: LigneProps) {
  return (
    <div className="relative pl-12">
      <dt className="text-sm text-primary-foreground/70">
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 flex size-9 items-center justify-center rounded-full bg-primary-foreground/10"
        >
          <Icone className="size-4" />
        </span>
        {titre}
      </dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}
