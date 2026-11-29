import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, House, Store, type LucideIcon } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { services, type ServiceLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const { adresse, telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

// Même lien que dans ContactInfo : Google Maps propose l'itinéraire.
const URL_ITINERAIRE = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`;

// Même soulignement discret que les coordonnées du Hero et de ContactInfo.
const soulignement =
  "underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary";

// Les deux façons dont un service se déroule.
type Guichet = "distance" | "boutique";

type Precisions = {
  guichet: Guichet;
  // Aide à reconnaître son cas (brevetée ou classique, par exemple).
  repere: string;
  // Ce qu'il faut fournir en ligne, ou apporter à la boutique.
  aPrevoir: string;
};

// Précisions propres à l'accueil, rangées par lien : elles reprennent les mots
// des pages de chaque service. Un service ajouté à `services` sans entrée ici
// s'affiche « À la boutique » avec sa description : ajoutez-le pour choisir.
const PRECISIONS: Record<string, Precisions> = {
  "/cles-brevetees": {
    guichet: "distance",
    repere: "Clés protégées, accompagnées d'une carte de propriété.",
    aPrevoir: "la carte de propriété, ou un dossier si vous ne l'avez plus",
  },
  "/cle-classique": {
    guichet: "distance",
    repere: "Clés courantes, sans carte de propriété.",
    aPrevoir: "2 photos de la clé, de face et de côté",
  },
  "/reproduction-telecommandes": {
    guichet: "boutique",
    repere: "Portails, garages, barrières, volets roulants et badges.",
    aPrevoir: "la télécommande ou le badge à reproduire",
  },
  "/auto-moto/reproduction-cles": {
    guichet: "boutique",
    repere: "Voitures, motos et scooters, avec ou sans puce.",
    aPrevoir:
      "le véhicule, la carte grise et toutes ses clés en état de marche",
  },
};

type InfosGuichet = {
  titre: string;
  sousTitre: ReactNode;
  icone: LucideIcon;
  // Mot posé devant ce qu'il faut prévoir pour chaque service.
  libelle: string;
};

const GUICHETS: Record<Guichet, InfosGuichet> = {
  distance: {
    titre: "Sans vous déplacer",
    sousTitre: "Commande ou devis en ligne",
    icone: House,
    libelle: "À fournir",
  },
  boutique: {
    titre: "À la boutique",
    sousTitre: (
      <a
        href={URL_ITINERAIRE}
        target="_blank"
        rel="noopener noreferrer"
        className={soulignement}
      >
        {adresse}
        <span className="sr-only">
          {" "}
          (itinéraire, s&apos;ouvre dans un nouvel onglet)
        </span>
      </a>
    ),
    icone: Store,
    libelle: "À apporter",
  },
};

const ORDRE: Guichet[] = ["distance", "boutique"];

// Variables CSS passées par `style` (React ne les type pas d'office).
type VariablesCss = CSSProperties & Record<`--${string}`, number>;

function LigneService({
  service,
  repere,
  aPrevoir,
  libelle,
}: {
  service: ServiceLink;
  repere: string;
  aPrevoir: string | undefined;
  libelle: string;
}) {
  return (
    // Lien étiré : le ::after du lien couvre toute la ligne (`relative`), un
    // seul lien pour toute la surface. Le contour de focus est dessiné à
    // l'intérieur de la ligne, il n'est donc jamais rogné par le panneau.
    //
    // Mobile : photo, nom et chevron sur une rangée, le texte dessous sur toute
    // la largeur. Dès sm : la photo et le chevron encadrent le nom et le texte.
    <li className="group/service relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 p-4 transition-colors last:rounded-b-2xl hover:bg-muted/60 active:bg-muted has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring sm:gap-x-5 sm:gap-y-1 sm:p-5">
      <div className="relative aspect-4/3 w-16 overflow-hidden rounded-md bg-muted outline -outline-offset-1 outline-black/10 sm:row-span-2 sm:w-32 sm:rounded-lg">
        <Image
          src={service.image}
          alt=""
          fill
          sizes="(min-width: 640px) 128px, 64px"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/service:scale-[1.04]"
        />
      </div>
      <h4 className="font-semibold text-balance sm:self-end sm:text-lg">
        <Link
          href={service.href}
          className="outline-none group-hover/service:underline group-hover/service:underline-offset-4 after:absolute after:inset-0"
        >
          {service.label}
        </Link>
      </h4>
      <ChevronRight
        aria-hidden="true"
        className="size-5 text-muted-foreground transition-[color,translate] group-hover/service:text-primary motion-safe:group-hover/service:translate-x-0.5 sm:col-start-3 sm:row-span-2 sm:row-start-1"
      />
      <div className="col-span-3 text-sm text-pretty sm:col-span-1 sm:col-start-2 sm:self-start">
        <p className="text-muted-foreground">{repere}</p>
        {aPrevoir && (
          <p className="mt-1.5">
            <span className="text-muted-foreground">{libelle}&nbsp;:</span>{" "}
            {aPrevoir}
          </p>
        )}
      </div>
    </li>
  );
}

function PanneauGuichet({
  guichet,
  lignes,
}: {
  guichet: Guichet;
  lignes: ServiceLink[];
}) {
  const { titre, sousTitre, icone: Icone, libelle } = GUICHETS[guichet];
  const titreId = `guichet-${guichet}`;

  return (
    // Dès lg, chaque panneau s'aligne sur les rangées de la grille parente
    // (subgrid) : en-têtes et lignes tombent à la même hauteur d'un panneau à
    // l'autre, quelle que soit la longueur des textes.
    <div className="rounded-2xl border bg-card shadow-sm lg:row-span-(--rangees) lg:grid lg:grid-rows-subgrid">
      <div className="flex items-start gap-3 p-5 sm:p-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
          <Icone aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 id={titreId} className="text-lg font-semibold">
            {titre}
          </h3>
          <p className="text-sm text-pretty text-muted-foreground">
            {sousTitre}
          </p>
        </div>
      </div>
      <ul
        role="list"
        aria-labelledby={titreId}
        className="divide-y border-t lg:row-span-(--services) lg:grid lg:grid-rows-subgrid"
      >
        {lignes.map((service) => {
          const precisions = PRECISIONS[service.href];
          return (
            <LigneService
              key={service.href}
              service={service}
              repere={precisions?.repere ?? service.description}
              aPrevoir={precisions?.aPrevoir}
              libelle={libelle}
            />
          );
        })}
      </ul>
    </div>
  );
}

export function Services() {
  const guichets = ORDRE.map((guichet) => ({
    guichet,
    lignes: services.filter(
      (s) => (PRECISIONS[s.href]?.guichet ?? "boutique") === guichet,
    ),
  })).filter(({ lignes }) => lignes.length > 0);

  // Nombre de rangées partagées par les deux panneaux : l'en-tête, puis autant
  // de lignes que le guichet le plus fourni.
  const servicesMax = Math.max(
    0,
    ...guichets.map(({ lignes }) => lignes.length),
  );
  const rangees: VariablesCss = {
    "--services": servicesMax,
    "--rangees": servicesMax + 1,
  };

  return (
    <Bande fond="page" id="services" titreId="services-titre">
      <div className="max-w-2xl">
        <h2
          id="services-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Que souhaitez-vous faire reproduire&nbsp;?
        </h2>
        <p className="mt-3 text-balance text-muted-foreground sm:text-lg">
          Selon la clé, tout se fait en ligne ou à la boutique. Voici ce
          qu&apos;il faut prévoir dans chaque cas.
        </p>
      </div>

      <div
        style={rangees}
        className="mt-8 grid gap-6 md:mt-10 lg:grid-cols-2 lg:gap-y-0"
      >
        {guichets.map(({ guichet, lignes }) => (
          <PanneauGuichet key={guichet} guichet={guichet} lignes={lignes} />
        ))}
      </div>

      <p className="mt-6 text-sm text-pretty text-muted-foreground sm:text-base">
        Un doute sur votre clé&nbsp;? Appelez-nous au{" "}
        <a
          href={`tel:${telephone}`}
          className={cn(
            "font-medium whitespace-nowrap text-foreground",
            soulignement,
          )}
        >
          {telephoneAffiche}
        </a>
        &nbsp;: nous vous orientons.
      </p>
    </Bande>
  );
}
