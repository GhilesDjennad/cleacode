import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { FileCheck, MapPin, Tag } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";

const { adresse } = CONTACT_BOUTIQUE;

const URL_ITINERAIRE = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`;

// Années de métier du serrurier, à renseigner quand le chiffre est confirmé.
// Tant que la valeur est null, la phrase ne cite aucun chiffre.
const ANNEES_DE_METIER: number | null = null;

const SERRURIER =
  ANNEES_DE_METIER === null
    ? "Un serrurier de métier"
    : `Un serrurier en activité depuis plus de ${ANNEES_DE_METIER} ans`;

// L'adresse ne se coupe qu'après la virgule : la rue, puis la ville.
const insecable = (texte: string) => texte.replaceAll(" ", " ");
const ADRESSE_SUR_DEUX_LIGNES = adresse.split(", ").map(insecable).join(", ");

type Preuve = {
  icone: LucideIcon;
  libelle: string;
  href: string;
  // Lien hors du site : ouvert dans un nouvel onglet.
  externe?: boolean;
  // Lu seulement par les lecteurs d'écran, entre parenthèses après le libellé.
  precision?: string;
};

type Raison = {
  titre: string;
  texte: string;
  preuve: Preuve;
};

// Des faits plutôt que des adjectifs : chaque raison dit où la vérifier.
const RAISONS: Raison[] = [
  {
    titre: "Un atelier à Paris",
    texte: `${SERRURIER} reproduit vos clés dans notre boutique du boulevard Richard-Lenoir.`,
    preuve: {
      icone: MapPin,
      libelle: ADRESSE_SUR_DEUX_LIGNES,
      href: URL_ITINERAIRE,
      externe: true,
      precision: "itinéraire, s'ouvre dans un nouvel onglet",
    },
  },
  {
    titre: "Vos clés protégées le restent",
    texte:
      "Nous ne reproduisons une clé brevetée que sur présentation de sa carte de propriété, ou d'un dossier si vous l'avez perdue.",
    preuve: {
      icone: FileCheck,
      libelle: "Voir ce qu'il faut fournir",
      href: "/cles-brevetees#justificatifs",
    },
  },
  {
    titre: "Le prix avant de commander",
    texte:
      "Les tarifs des clés brevetées sont affichés en ligne. Pour une clé classique, vous recevez un devis sur photos et ne payez que si vous l'acceptez.",
    preuve: {
      icone: Tag,
      libelle: "Voir les tarifs des clés brevetées",
      href: "/cles-brevetees/catalogue",
    },
  },
];

// La preuve est une petite pastille entièrement cliquable : le lien s'étend à
// toute sa surface (pseudo-élément), le contour de focus se pose sur elle.
const pastille =
  "relative flex w-fit gap-2 self-start rounded-lg bg-muted/60 px-3.5 py-2.5 transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring";
const lien =
  "font-medium text-primary underline decoration-primary/40 underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-lg";

function LienPreuve({
  icone: Icone,
  libelle,
  href,
  externe,
  precision,
}: Preuve) {
  const contenu = (
    <>
      {libelle}
      {precision && <span className="sr-only"> ({precision})</span>}
    </>
  );
  return (
    <p className={pastille}>
      <Icone
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-primary"
      />
      {externe ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={lien}
        >
          {contenu}
        </a>
      ) : (
        <Link href={href} className={lien}>
          {contenu}
        </Link>
      )}
    </p>
  );
}

export function WhyChooseUs() {
  return (
    <Bande fond="carte" titreId="pourquoi-titre">
      <div className="max-w-2xl">
        <h2
          id="pourquoi-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Pourquoi nous confier vos clés
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
          Ce qui nous distingue, et où le vérifier.
        </p>
      </div>

      {/* Une rangée par raison : le fait à gauche, sa preuve dans une colonne
          à droite (dessous sur mobile). */}
      <ul role="list" className="mt-8 divide-y border-y md:mt-10">
        {RAISONS.map(({ titre, texte, preuve }) => (
          <li
            key={titre}
            className="grid gap-x-10 gap-y-4 py-6 sm:py-8 md:grid-cols-[minmax(0,1fr)_15rem] lg:grid-cols-[minmax(0,40rem)_minmax(0,1fr)] lg:gap-x-16"
          >
            <div>
              <h3 className="text-lg font-semibold text-balance sm:text-xl lg:text-2xl">
                {titre}
              </h3>
              <p className="mt-2 max-w-xl text-pretty text-muted-foreground lg:text-lg">
                {texte}
              </p>
            </div>
            <LienPreuve {...preuve} />
          </li>
        ))}
      </ul>
    </Bande>
  );
}
