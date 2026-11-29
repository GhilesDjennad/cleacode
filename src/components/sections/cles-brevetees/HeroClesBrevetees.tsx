import Image from "next/image";
import { Pause, Phone, Play, Truck } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { LienBouton } from "@/components/commun/LienBouton";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

const URL_CATALOGUE = "/cles-brevetees/catalogue";

const marques = [
  { nom: "Bricard", logo: "/images/marques/bricard.png" },
  { nom: "Dom", logo: "/images/marques/dom.png" },
  { nom: "Abus", logo: "/images/marques/abus.png" },
  {
    nom: "Winkhaus / Zeiss Ikon",
    logo: "/images/marques/winkhaus-zeiss-ikon.png",
  },
  { nom: "Iseo City Cavers", logo: "/images/marques/iseo-city-cavers.png" },
  { nom: "Kaba", logo: "/images/marques/kaba.png" },
  { nom: "Deny Fontaine", logo: "/images/marques/deny-fontaine.png" },
  { nom: "Vachette", logo: "/images/marques/vachette.png" },
  { nom: "Mul-T-Lock", logo: "/images/marques/mul-t-lock.png" },
  { nom: "Dierre", logo: "/images/marques/dierre.png" },
  { nom: "Abloy", logo: "/images/marques/abloy.png" },
  { nom: "Cyc", logo: "/images/marques/cyc.png" },
  { nom: "Keso", logo: "/images/marques/keso.png" },
  { nom: "FTH Thirard", logo: "/images/marques/fth-thirard.png" },
  { nom: "Anker", logo: "/images/marques/anker.png" },
];

// Même retour au survol et au clic que le bouton du Hero de l'accueil, coupé
// si l'utilisateur a demandé moins d'animations.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

const soulignement =
  "rounded-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Largeur réelle de chaque photo : un peu plus de la moitié de son cadre.
const TAILLES_PHOTO = "(min-width: 768px) 17rem, 12rem";

// Composant serveur : aucun JavaScript, tout est visible dès le premier affichage.
export function HeroClesBrevetees() {
  return (
    <>
      <Bande fond="carte" titreId="cles-brevetees-titre">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <h1
              id="cles-brevetees-titre"
              className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl md:text-4xl lg:text-5xl"
            >
              Reproduction de clés brevetées
            </h1>
            <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
              Une clé brevetée ne se copie que sur justificatif de
              propriété&nbsp;: personne ne peut en obtenir un double à votre
              insu. Chaque modèle du catalogue indique son prix et les
              justificatifs à fournir.
            </p>

            <div className="mt-8">
              <LienBouton
                href={URL_CATALOGUE}
                size="lg"
                className={cn(
                  "h-11 w-full px-5 sm:w-auto md:text-base",
                  pression,
                )}
              >
                Voir le catalogue
              </LienBouton>
            </div>

            <ul className="mt-6 flex flex-col gap-3 text-sm text-pretty text-muted-foreground">
              <li className="flex gap-2">
                <Truck
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                Clé au numéro reçue avant 15&nbsp;h&nbsp;: expédiée le jour
                même.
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
                    className={cn(
                      soulignement,
                      "whitespace-nowrap tabular-nums",
                    )}
                  >
                    {telephoneAffiche}
                  </a>
                  .
                </span>
              </li>
            </ul>
          </div>

          <PhotosCles />
        </div>
      </Bande>

      {/* Le bandeau traverse toute la fenêtre : il suit la bande au lieu d'être
          dans son conteneur, limité à la largeur du contenu. */}
      <MarquesTicker />
    </>
  );
}

// Deux modèles de clés brevetées, décalés en hauteur. Le nom du modèle est gravé
// sur chaque tête de clé : la photo suffit à le montrer.
function PhotosCles() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-68 sm:max-w-xs md:max-w-sm">
      <div className="absolute top-0 left-0 aspect-3/5 w-[56%]">
        <Image
          src="/images/services/cles-brevetees/cle-vachette.png"
          alt="Clé Vachette Radialis"
          fill
          sizes={TAILLES_PHOTO}
          loading="eager"
          fetchPriority="high"
          className="object-contain drop-shadow-lg"
        />
      </div>
      <div className="absolute right-0 bottom-0 aspect-3/5 w-[56%]">
        <Image
          src="/images/services/cles-brevetees/cle-heracles.png"
          alt="Clé Héraclès IX SR"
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

// Une copie de la liste. Sa marge de droite fait partie de sa largeur : la
// piste en contient deux, donc -50 % = exactement une copie, sans saut.
function ListeMarques({ decorative = false }: { decorative?: boolean }) {
  return (
    <ul
      role="list"
      aria-label={decorative ? undefined : "Marques de clés brevetées"}
      aria-hidden={decorative || undefined}
      className={
        decorative
          ? "flex shrink-0 items-center motion-reduce:hidden"
          : "flex shrink-0 items-center motion-reduce:w-full motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4"
      }
    >
      {marques.map((marque) => (
        <li
          key={marque.nom}
          className="relative mr-10 h-8 w-28 shrink-0 transition-transform duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:scale-115 motion-reduce:mx-5"
        >
          <Image
            src={marque.logo}
            alt={decorative ? "" : marque.nom}
            fill
            sizes="112px"
            className="object-contain"
          />
        </li>
      ))}
    </ul>
  );
}

function MarquesTicker() {
  return (
    <div className="group/defile relative overflow-hidden border-y bg-card py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-linear-to-r from-card to-transparent motion-reduce:hidden" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-linear-to-l from-card to-transparent motion-reduce:hidden" />

      {/* Pause du défilement (WCAG 2.2.2) : une case à cocher habillée en
          bouton, sans JavaScript. Cochée = en pause. */}
      <label className="absolute top-1/2 right-3 z-20 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full border bg-card text-muted-foreground shadow-xs transition-colors after:absolute after:-inset-1.75 hover:bg-accent hover:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:hidden">
        <input type="checkbox" className="peer sr-only" />
        <Pause className="size-3.5 peer-checked:hidden" aria-hidden="true" />
        <Play
          className="hidden size-3.5 peer-checked:block"
          aria-hidden="true"
        />
        <span className="sr-only">
          Mettre en pause le défilement des marques
        </span>
      </label>

      <div className="flex w-max animate-marquee group-hover/defile:[animation-play-state:paused] group-has-checked/defile:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none">
        <ListeMarques />
        <ListeMarques decorative />
      </div>
    </div>
  );
}
