import Image from "next/image";
import { ClipboardList, Phone } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { LienBouton } from "@/components/commun/LienBouton";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

const soulignement =
  "rounded-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Largeur réelle de chaque photo : un peu plus de la moitié de son cadre.
const TAILLES_PHOTO = "(min-width: 768px) 17rem, 12rem";

// Composant serveur : aucun JavaScript, tout est visible dès le premier affichage.
// Même structure que les Heros des clés brevetées et auto/moto ; ici, le repère
// principal est l'original à apporter : la copie se fait à partir de son signal.
export function HeroTelecommandes() {
  return (
    <Bande fond="carte" titreId="telecommandes-titre">
      <div className="grid items-center gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div>
          <h1
            id="telecommandes-titre"
            className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl md:text-4xl lg:text-5xl"
          >
            Reproduction de télécommandes et badges
          </h1>
          <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
            Portails, portes de garage, barrières, volets roulants et badges
            d&apos;accès&nbsp;: nous reproduisons votre télécommande ou votre
            badge à la boutique, à Paris&nbsp;11e.
          </p>

          <div className="mt-8">
            <LienBouton
              href="#comment-obtenir"
              size="lg"
              className={cn(
                "h-11 w-full px-5 sm:w-auto md:text-base",
                pression,
              )}
            >
              Comment obtenir votre télécommande
            </LienBouton>
          </div>

          <ul className="mt-6 flex flex-col gap-3 text-sm text-pretty text-muted-foreground">
            <li className="flex gap-2">
              <ClipboardList
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span>
                <span className="font-medium text-foreground">
                  À apporter&nbsp;:
                </span>{" "}
                la télécommande ou le badge à reproduire, en état de marche.
              </span>
            </li>
            <li className="flex gap-2">
              <Phone
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span>
                Un doute sur votre modèle&nbsp;? Appelez&nbsp;le&nbsp;
                <a
                  href={`tel:${telephone}`}
                  className={cn(soulignement, "whitespace-nowrap tabular-nums")}
                >
                  {telephoneAffiche}
                </a>{" "}
                avant de venir.
              </span>
            </li>
          </ul>
        </div>

        <PhotosCles />
      </div>
    </Bande>
  );
}

// Une télécommande et un badge, décalés en hauteur.
function PhotosCles() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-68 sm:max-w-xs md:max-w-sm">
      <div className="absolute top-0 left-0 aspect-4/5 w-[56%]">
        <Image
          src="/images/services/telecommandes/telecommande.png"
          alt="Télécommande V2"
          fill
          sizes={TAILLES_PHOTO}
          loading="eager"
          fetchPriority="high"
          className="object-contain drop-shadow-lg"
        />
      </div>
      <div className="absolute right-0 bottom-0 aspect-4/5 w-[56%]">
        <Image
          src="/images/services/telecommandes/badge.png"
          alt="Badge Intratone"
          fill
          sizes={TAILLES_PHOTO}
          loading="eager"
          fetchPriority="high"
          className="object-contain drop-shadow-lg"
        />
      </div>
    </div>
  );
}
