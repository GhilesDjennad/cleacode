import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type PageLegaleProps = {
  titre: string;
  // Une phrase sous le titre : ce que l'on trouve sur la page
  introduction?: ReactNode;
  // Date de la dernière modification, telle qu'affichée (« 22 novembre 2026 »)
  miseAJour?: string;
  // Articles numérotés (1., 2.…), dans les titres comme dans le sommaire
  numeroter?: boolean;
  children: ReactNode;
};

type SectionLegaleProps = {
  titre: string;
  // Ancre de la section ; par défaut, tirée du titre (« Éditeur du site » → editeur-du-site)
  id?: string;
  children: ReactNode;
};

type EntreeSommaire = { titre: string; ancre: string };

// Le sommaire n'aide que sur un contenu long : en dessous de ce nombre de
// sections, la page se lit d'un coup d'œil.
const SEUIL_SOMMAIRE = 5;

// Sur mobile, une bande blanche d'un bord à l'autre ; dès sm, une feuille.
const feuille =
  "-mx-4 border-y bg-card px-4 py-8 shadow-sm sm:mx-0 sm:rounded-2xl sm:border sm:p-10 print:border-0 print:p-0 print:shadow-none";

// Numéros d'articles par un compteur CSS : rien à renuméroter quand on ajoute
// ou déplace une section. Le sommaire suit le même ordre.
const numerotation =
  "[counter-reset:article] [&>section]:[counter-increment:article] [&>section>h2]:before:mr-2 [&>section>h2]:before:text-muted-foreground [&>section>h2]:before:tabular-nums [&>section>h2]:before:content-[counter(article)'.']";

// Styles du texte juridique : les pages n'ont qu'à écrire du HTML simple
// (paragraphes, listes, liens, intertitres h3).
const contenu = cn(
  "mt-4 space-y-4 leading-7 text-pretty text-foreground/90",
  // Environ 65 caractères par ligne pour le texte courant
  "[&_ol]:max-w-prose [&_p]:max-w-prose [&_ul]:max-w-prose",
  "[&_h3]:font-semibold [&_h3]:text-foreground",
  "[&_li]:marker:text-muted-foreground [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5",
  "[&_strong]:font-semibold [&_strong]:text-foreground",
  "[&_a]:rounded-sm [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:decoration-primary/40 [&_a]:underline-offset-4 [&_a]:transition-colors [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-ring [&_a:hover]:decoration-primary",
);

export function versAncre(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Composant serveur, commun aux mentions légales, aux CGV et à la politique de
// confidentialité.
export function PageLegale({
  titre,
  introduction,
  miseAJour,
  numeroter = false,
  children,
}: PageLegaleProps) {
  const sections = listerSections(children);
  const avecSommaire = sections.length >= SEUIL_SOMMAIRE;

  return (
    <main
      id="contenu"
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8"
    >
      <div
        className={cn(
          "mx-auto max-w-3xl",
          avecSommaire &&
            "lg:grid lg:max-w-none lg:grid-cols-[minmax(0,13rem)_minmax(0,48rem)] lg:justify-center lg:gap-x-12",
        )}
      >
        <header className={cn(avecSommaire && "lg:col-start-2")}>
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {titre}
          </h1>
          {introduction && (
            <p className="mt-3 text-lg text-pretty text-muted-foreground">
              {introduction}
            </p>
          )}
          {miseAJour && (
            <p className="mt-3 text-sm text-muted-foreground">
              Mise à jour le {miseAJour}
            </p>
          )}
        </header>

        {avecSommaire && <Sommaire sections={sections} numeroter={numeroter} />}

        <article
          className={cn(
            feuille,
            "mt-8 divide-y md:mt-10",
            avecSommaire && "lg:col-start-2",
            numeroter && numerotation,
          )}
        >
          {children}
        </article>
      </div>
    </main>
  );
}

export function SectionLegale({ titre, id, children }: SectionLegaleProps) {
  const ancre = id ?? versAncre(titre);
  return (
    <section aria-labelledby={ancre} className="py-8 first:pt-0 last:pb-0">
      {/* scroll-mt : un peu d'air sous l'en-tête collant quand on arrive par l'ancre */}
      <h2
        id={ancre}
        className="scroll-mt-6 text-xl font-semibold tracking-tight text-balance"
      >
        {titre}
      </h2>
      <div className={contenu}>{children}</div>
    </section>
  );
}

// Le sommaire se construit à partir des sections passées à la page : rien à
// tenir à jour à la main. Seules les SectionLegale directes sont prises.
function listerSections(children: ReactNode): EntreeSommaire[] {
  return Children.toArray(children)
    .filter(estSection)
    .map(({ props }) => ({
      titre: props.titre,
      ancre: props.id ?? versAncre(props.titre),
    }));
}

function estSection(
  noeud: ReactNode,
): noeud is ReactElement<SectionLegaleProps> {
  return isValidElement(noeud) && noeud.type === SectionLegale;
}

// Mobile : un bloc dépliable, fermé, sous le titre. Ordinateur : une colonne
// qui reste visible pendant la lecture. Une seule des deux est affichée.
function Sommaire({
  sections,
  numeroter,
}: {
  sections: EntreeSommaire[];
  numeroter: boolean;
}) {
  const liens = (
    <ol role="list" className="space-y-1 text-sm">
      {sections.map(({ titre, ancre }, rang) => (
        <li key={ancre}>
          <a
            href={`#${ancre}`}
            className="flex gap-2 rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {numeroter && (
              <span className="min-w-[3ch] shrink-0 text-right tabular-nums">
                {rang + 1}.
              </span>
            )}
            {titre}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <details className="group mt-6 rounded-xl border bg-card lg:hidden print:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          Sur cette page
          <span className="flex items-center gap-2 text-muted-foreground">
            {sections.length} sections
            <ChevronDown
              aria-hidden="true"
              className="size-4 transition-transform group-open:rotate-180"
            />
          </span>
        </summary>
        <nav aria-label="Sur cette page" className="border-t px-2 py-3">
          {liens}
        </nav>
      </details>

      <nav
        aria-label="Sur cette page"
        className="hidden lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block print:hidden!"
      >
        <div className="sticky top-[calc(var(--hauteur-collant,7rem)+1.5rem)]">
          <p className="px-2 text-sm font-semibold">Sur cette page</p>
          <div className="mt-3">{liens}</div>
        </div>
      </nav>
    </>
  );
}
