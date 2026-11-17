import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { LienBouton } from "@/components/commun/LienBouton";
import { BadgeCheck, KeyRound, Lock, Pause, Play } from "lucide-react";

const pointsForts = [
  { icon: BadgeCheck, label: "Reproduction certifiée" },
  { icon: Lock, label: "Paiement sécurisé" },
];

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
      <label className="absolute top-1/2 right-3 z-20 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full border bg-card text-muted-foreground shadow-xs transition-colors after:absolute after:-inset-1.75 hover:bg-accent hover:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 motion-reduce:hidden">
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

export function HeroClesBrevetees() {
  return (
    <section
      aria-labelledby="cles-brevetees-titre"
      className="relative isolate overflow-hidden bg-card"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          {/* Texte. Pas d'animation d'entrée : le serveur envoie ce contenu
              visible tout de suite, sans attendre le chargement du JavaScript. */}
          <div className="relative flex flex-col gap-5 text-center md:text-left">
            <KeyRound
              className="pointer-events-none absolute -top-10 right-0 -z-10 hidden size-56 text-primary/5 md:block"
              strokeWidth={1}
            />

            <Badge variant="secondary" className="mx-auto w-fit md:mx-0">
              Clés protégées
            </Badge>
            <h1
              id="cles-brevetees-titre"
              className="text-4xl font-bold tracking-tight sm:text-5xl"
            >
              <span className="text-primary">Clés</span> brevetées
            </h1>
            <p className="text-lg text-pretty text-muted-foreground">
              La duplication de vos clés protégées, en toute sécurité et dans le
              respect des règles de propriété.
            </p>

            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 md:justify-start md:gap-3">
              {pointsForts.map((point) => {
                const Icon = point.icon;
                return (
                  <div
                    key={point.label}
                    className="group/pastille flex items-center gap-1.5 rounded-full py-1.5 text-sm text-foreground transition-[background-color,translate] duration-200 motion-safe:hover:-translate-y-0.5 md:border md:border-primary/20 md:bg-primary/5 md:px-3 md:hover:bg-primary/10"
                  >
                    <span className="inline-flex transition-transform duration-200 motion-safe:group-hover/pastille:scale-115 motion-safe:group-hover/pastille:-rotate-10">
                      <Icon className="size-3.5 text-primary" />
                    </span>
                    {point.label}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col items-center gap-2 sm:items-start">
              <div className="hidden w-full sm:mx-auto sm:block sm:w-fit md:mx-0">
                <LienBouton
                  href="/cles-brevetees/catalogue"
                  size="lg"
                  className="w-full cursor-pointer motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97] sm:w-auto"
                >
                  Voir le catalogue
                </LienBouton>
              </div>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Sans engagement · Devis gratuit
              </p>
            </div>
          </div>

          {/* Photos empilées */}
          <div className="relative mx-auto aspect-square w-full max-w-lg md:max-w-sm">
            <div className="absolute top-0 left-0 z-0 aspect-3/5 w-[56%] rounded-2xl">
              <div className="relative h-full w-full p-1 transition-transform duration-300 motion-safe:hover:scale-108 motion-safe:hover:-rotate-2">
                <Image
                  src="/images/services/cles-brevetees/cle-vachette.png"
                  alt="Clé Vachette Radialis reproduite"
                  fill
                  sizes="(max-width: 768px) 50vw, 300px"
                  quality={100}
                  priority
                  className="object-contain p-1 drop-shadow-lg"
                />
              </div>
            </div>
            <div className="absolute right-0 bottom-0 z-10 aspect-3/5 w-[56%] rounded-2xl">
              <div className="relative h-full w-full p-1 transition-transform duration-300 motion-safe:hover:scale-108 motion-safe:hover:rotate-2">
                <Image
                  src="/images/services/cles-brevetees/cle-heracles.png"
                  alt="Clé Héraclès IX SR reproduite"
                  fill
                  sizes="(max-width: 768px) 50vw, 300px"
                  quality={100}
                  priority
                  className="object-contain p-1 drop-shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <MarquesTicker />

      {/* Indicateur de défilement : décoratif, masqué sur mobile */}
      <div
        aria-hidden="true"
        className="mx-auto hidden max-w-6xl justify-center px-4 py-8 sm:px-6 md:flex lg:px-8"
      >
        <div className="flex h-9 w-6 items-start justify-center rounded-full border-2 border-foreground/40 p-1.5">
          <div className="h-1.5 w-1 animate-scroll-dot rounded-full bg-foreground/80 motion-reduce:animate-none" />
        </div>
      </div>
    </section>
  );
}
