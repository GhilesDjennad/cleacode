import Image from "next/image";
import { LienBouton } from "@/components/commun/LienBouton";
import { cn } from "@/lib/utils";

// Clé détourée (fond transparent) : /public/images/cles/cle-vachette.webp
const CLE = {
  src: "/images/cles/cle-vachette.webp",
  largeur: 825,
  hauteur: 641,
} as const;

// Silhouette de la clé et fenêtre de sa tête, dans le repère de l'image :
// c'est le tracé du double, avant qu'il ne devienne une vraie clé.
const CONTOUR_CLE =
  "M72 610L65 610L55 606L45 596L34 581L31 576L30 570L32 562L35 557L68 534L73 523L80 521L81 513L93 504L214 422L221 419L243 402L261 391L273 386L275 384L277 372L285 361L372 301L373 291L368 272L366 260L365 228L368 204L374 185L381 167L392 151L407 132L418 122L440 105L495 69L549 35L563 30L581 31L592 35L607 44L767 221L792 251L794 259L795 282L786 299L779 308L760 327L709 364L642 406L616 416L587 423L564 425L544 425L518 421L504 417L481 407L453 393L444 393L405 416L345 456L339 455L330 448L325 448L314 458L306 463L299 469L292 473L280 485L267 492L259 495L252 501L224 518L212 529L195 539L183 549L159 562L139 577L132 581L124 591L104 604L97 606L86 606ZM651 212L660 209L671 201L674 197L672 193L653 169L644 161L634 158L623 161L613 169L608 176L607 184L610 194L616 202L628 210L640 213Z";

const apparitionAuSurvol =
  "transition-[opacity,filter] duration-500 ease-out motion-reduce:transition-none";

function CleEtSonDouble() {
  return (
    <div
      aria-hidden="true"
      className="relative aspect-5/4 w-full max-w-md md:max-w-none"
    >
      {/* Le double, derrière : contour en pointillés, remplacé par la clé au survol ou au focus du bouton */}
      <div className="absolute right-0 bottom-0 w-[82%]">
        <Image
          src={CLE.src}
          alt=""
          width={CLE.largeur}
          height={CLE.hauteur}
          sizes="(min-width: 1024px) 480px, (min-width: 768px) 42vw, 80vw"
          className={cn(
            "h-auto w-full opacity-25 grayscale group-has-[a:focus-visible]/cta:opacity-100 group-has-[a:focus-visible]/cta:grayscale-0 group-has-[a:hover]/cta:opacity-100 group-has-[a:hover]/cta:grayscale-0",
            apparitionAuSurvol,
          )}
        />
        <svg
          viewBox={`0 0 ${CLE.largeur} ${CLE.hauteur}`}
          focusable="false"
          className={cn(
            "absolute inset-0 size-full overflow-visible group-has-[a:focus-visible]/cta:opacity-0 group-has-[a:hover]/cta:opacity-0",
            apparitionAuSurvol,
          )}
        >
          <path
            d={CONTOUR_CLE}
            fill="none"
            strokeLinejoin="round"
            className="stroke-primary-foreground/70 stroke-2 [stroke-dasharray:10_8] [vector-effect:non-scaling-stroke]"
          />
        </svg>
      </div>

      {/* L'original, devant */}
      <Image
        src={CLE.src}
        alt=""
        width={CLE.largeur}
        height={CLE.hauteur}
        sizes="(min-width: 1024px) 480px, (min-width: 768px) 42vw, 80vw"
        className="absolute top-0 left-0 h-auto w-[82%] drop-shadow-[0_18px_24px_rgb(0_0_0/0.35)]"
      />
    </div>
  );
}

export function CtaClesBrevetees() {
  return (
    <section
      aria-labelledby="cta-cles-brevetees-titre"
      className="group/cta relative overflow-hidden bg-primary text-primary-foreground"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 sm:px-6 sm:py-20 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-8 lg:gap-10 lg:px-8 lg:py-24">
        <div className="flex flex-col items-start gap-5">
          <h2
            id="cta-cles-brevetees-titre"
            className="text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl"
          >
            Commandez le double de votre clé brevetée
          </h2>
          <p className="max-w-prose text-lg text-pretty text-primary-foreground/90">
            Choisissez votre modèle dans le catalogue, joignez votre carte de
            propriété ou le dossier alternatif, puis validez la commande en
            ligne.
          </p>
          <div className="mt-2 w-full sm:w-auto">
            <LienBouton
              href="/cles-brevetees/catalogue"
              variant="secondary"
              size="lg"
              className="h-14 w-full cursor-pointer px-10 text-lg focus-visible:border-primary-foreground focus-visible:ring-primary-foreground motion-safe:hover:scale-105 motion-safe:active:scale-[0.97] sm:w-auto"
            >
              Choisir ma clé
            </LienBouton>
          </div>
        </div>

        <CleEtSonDouble />
      </div>
    </section>
  );
}
