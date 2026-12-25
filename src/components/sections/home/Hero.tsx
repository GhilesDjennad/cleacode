import { Phone, Truck } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { LienBouton } from "@/components/commun/LienBouton";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";
import { VideoAtelier } from "./VideoAtelier";

const { adresse, telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

// Même lien que dans ContactInfo : Google Maps propose l'itinéraire.
const URL_ITINERAIRE = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`;

// Les liens du comptoir sont des coordonnées : un soulignement discret suffit
// à les signaler (même style que dans ContactInfo).
const soulignement =
  "underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary";

// Pression des boutons, comme ailleurs sur le site. Rien si le visiteur a
// demandé moins d'animations.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// Largeur réelle du cadre vidéo : pleine largeur sur mobile (28 rem au plus),
// puis la colonne de droite.
const TAILLES_VIDEO =
  "(min-width: 1024px) 34vw, (min-width: 768px) 38vw, (min-width: 640px) 28rem, 92vw";

export function Hero() {
  return (
    <Bande
      fond="carte"
      titreId="accueil-titre"
      className="grid items-center gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10 lg:gap-16"
    >
      <div>
        <h1
          id="accueil-titre"
          className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl md:text-4xl lg:text-5xl xl:text-6xl"
        >
          Vos clés reproduites à Paris&nbsp;11
          {/* « e » en exposant, le haut aligné sur celui des chiffres */}
          <sup className="-top-[0.85em] text-[0.5em]">e</sup>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground md:text-balance lg:text-xl">
          Clés brevetées, clés auto et moto, télécommandes et badges&nbsp;:
          passez à la boutique ou faites votre demande en ligne.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <LienBouton
            href="#services"
            size="lg"
            className={cn("h-11 grow px-5 sm:grow-0 md:text-base", pression)}
          >
            Faire reproduire une clé
          </LienBouton>
          {/* Mobile seulement : sur ordinateur, le numéro est dans le comptoir */}
          <LienBouton
            href={`tel:${telephone}`}
            variant="outline"
            size="lg"
            className={cn("h-11 grow px-5 sm:grow-0 md:hidden", pression)}
          >
            <Phone aria-hidden="true" />
            Appeler
          </LienBouton>
        </div>
        <p className="mt-4 flex gap-2 text-sm text-pretty text-muted-foreground">
          <Truck
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          Clé au numéro reçue avant 15&nbsp;h&nbsp;: expédiée le jour même.
        </p>

        {/* Le comptoir : où venir, comment joindre, est-ce ouvert */}
        <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t pt-5 sm:mt-10">
          <div>
            <dt className="text-sm text-muted-foreground">Boutique</dt>
            <dd className="mt-1">
              <a
                href={URL_ITINERAIRE}
                target="_blank"
                rel="noopener noreferrer"
                className={soulignement}
              >
                {adresse.split(", ").map((ligne) => (
                  <span key={ligne} className="block">
                    {ligne}
                  </span>
                ))}
                <span className="sr-only">
                  {" "}
                  (itinéraire, s&apos;ouvre dans un nouvel onglet)
                </span>
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Téléphone</dt>
            <dd className="mt-1">
              <a
                href={`tel:${telephone}`}
                className={cn("font-semibold tabular-nums", soulignement)}
              >
                {telephoneAffiche}
              </a>
            </dd>
          </div>
          {/* Largeur réservée elle aussi : sans elle, l'état qui arrive peut
              faire passer ce bloc à la ligne (vers 1 024 px) et décaler le Hero. */}
          <div className="min-w-56">
            <dt className="text-sm text-muted-foreground">En ce moment</dt>
            {/* Place réservée : l'état d'ouverture n'existe que dans le
                navigateur, il ne doit rien pousser en apparaissant. */}
            <dd className="mt-1 min-h-7">
              <StatutOuverture variante="clair" prochain />
            </dd>
          </div>
        </dl>
      </div>

      <VideoAtelier
        src="/videos/hero-atelier.mp4"
        poster="/videos/hero-poster.png"
        legende="Notre atelier"
        sizes={TAILLES_VIDEO}
        className="mx-auto w-full max-w-md md:max-w-none"
      />
    </Bande>
  );
}
