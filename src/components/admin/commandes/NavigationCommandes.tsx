"use client";

import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  use,
  useEffect,
  useId,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { LoaderCircle, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  ONGLETS,
  ONGLET_PAR_DEFAUT,
  adresseCommandes,
  lireFiltres,
  normaliserRecherche,
  pluriel,
  type FiltresCommandes,
  type Onglet,
} from "@/lib/admin/affichageCommandes";
import { cn } from "@/lib/utils";

// Onglets, recherche et pages changent l'adresse. Pendant que le serveur
// prépare la nouvelle liste, l'ancienne reste affichée, estompée, et l'onglet
// demandé est déjà allumé. La zone garde aussi le texte tapé dans la
// recherche : un onglet cliqué pendant la frappe l'emporte avec lui.

type Options = { remplacer?: boolean; defiler?: boolean };

type Zone = {
  // La vue demandée : celle de l'adresse, ou celle qui est en chemin
  vise: FiltresCommandes;
  enCours: boolean;
  naviguer: (cible: Partial<FiltresCommandes>, options?: Options) => void;
  // Le texte du champ de recherche, tel que tapé
  saisie: string;
  taper: (texte: string) => void;
  chercher: (texte: string) => void;
};

const ContexteZone = createContext<Zone | null>(null);

// Délai sans frappe avant de lancer la recherche
const DELAI_SAISIE = 400;

export function ZoneCommandes({
  filtres,
  children,
}: {
  filtres: FiltresCommandes;
  children: ReactNode;
}) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [vise, viser] = useOptimistic(filtres);
  const [saisie, setSaisie] = useState(filtres.recherche);
  const [frappeEnCours, setFrappeEnCours] = useState(false);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);

  // L'adresse a changé sans le champ (Retour, « Effacer la recherche ») : le
  // champ reprend sa valeur, sauf si l'admin est en train de taper
  const [rechercheVue, setRechercheVue] = useState(filtres.recherche);
  if (filtres.recherche !== rechercheVue) {
    setRechercheVue(filtres.recherche);
    if (!frappeEnCours && normaliserRecherche(saisie) !== filtres.recherche)
      setSaisie(filtres.recherche);
  }

  useEffect(
    () => () => {
      if (minuterie.current) clearTimeout(minuterie.current);
    },
    [],
  );

  function arreterSaisie() {
    if (minuterie.current) clearTimeout(minuterie.current);
    minuterie.current = null;
    setFrappeEnCours(false);
  }

  function naviguer(
    cible: Partial<FiltresCommandes>,
    { remplacer = false, defiler = false }: Options = {},
  ) {
    arreterSaisie();
    const href = adresseCommandes(cible);
    demarrer(() => {
      // Ce que le serveur lira dans la nouvelle adresse
      viser(
        lireFiltres(
          Object.fromEntries(new URLSearchParams(href.split("?")[1])),
        ),
      );
      if (remplacer) router.replace(href, { scroll: defiler });
      else router.push(href, { scroll: defiler });
    });
  }

  function chercher(texte: string) {
    setSaisie(texte);
    const recherche = normaliserRecherche(texte);
    if (recherche === vise.recherche) {
      arreterSaisie();
      return;
    }
    // Une nouvelle recherche repart de la page 1, dans l'onglet demandé ;
    // « replace » : chaque mot tapé n'ajoute pas une entrée à l'historique
    naviguer({ onglet: vise.onglet, recherche }, { remplacer: true });
  }

  function taper(texte: string) {
    setSaisie(texte);
    setFrappeEnCours(true);
    if (minuterie.current) clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => chercher(texte), DELAI_SAISIE);
  }

  return (
    <ContexteZone value={{ vise, enCours, naviguer, saisie, taper, chercher }}>
      {children}
    </ContexteZone>
  );
}

function useZone() {
  const zone = use(ContexteZone);
  if (!zone)
    throw new Error(
      "Les filtres des commandes s'utilisent dans <ZoneCommandes>.",
    );
  return zone;
}

export function ResultatsCommandes({ children }: { children: ReactNode }) {
  const { enCours } = useZone();
  return (
    <div
      aria-busy={enCours || undefined}
      className={cn(
        "transition-opacity duration-200 motion-reduce:transition-none",
        enCours && "opacity-60",
      )}
    >
      {children}
    </div>
  );
}

// Clic du milieu, Ctrl ou Cmd-clic : le lien s'ouvre dans un autre onglet,
// normalement
function clicOrdinaire(evenement: MouseEvent<HTMLAnchorElement>) {
  return (
    evenement.button === 0 &&
    !evenement.metaKey &&
    !evenement.ctrlKey &&
    !evenement.shiftKey &&
    !evenement.altKey
  );
}

export function OngletsCommandes({
  compteurs,
}: {
  compteurs: Record<Onglet, number>;
}) {
  const { vise, saisie, naviguer } = useZone();
  // Le texte tapé part avec l'onglet, même avant la fin du délai de saisie
  const recherche = normaliserRecherche(saisie);

  return (
    // Sur mobile, la rangée défile de côté plutôt que de passer à la ligne ;
    // un fondu à droite signale les onglets qui dépassent
    <div className="relative -mx-4 sm:mx-0">
      <nav
        aria-label="Statut des commandes"
        className="overflow-x-auto px-4 sm:px-0"
      >
        <ul className="flex min-w-max border-b">
          {ONGLETS.map(({ code, libelle }) => {
            const actif = code === vise.onglet;
            const nombre = compteurs[code];
            return (
              <li key={code}>
                <Link
                  href={adresseCommandes({ onglet: code, recherche })}
                  scroll={false}
                  aria-current={actif ? "page" : undefined}
                  aria-label={`${libelle}, ${nombre === 0 ? "aucune commande" : pluriel(nombre, "commande")}`}
                  onClick={(evenement) => {
                    if (!clicOrdinaire(evenement)) return;
                    evenement.preventDefault();
                    if (!actif) naviguer({ onglet: code, recherche });
                  }}
                  className={cn(
                    "-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    actif
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                  )}
                >
                  {libelle}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-xs leading-none tabular-nums",
                      // Du travail en attente : le compteur prend la couleur du statut
                      code === "a-preparer" && nombre > 0
                        ? "bg-warning/15 text-warning"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {nombre}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-background sm:hidden"
      />
    </div>
  );
}

export function RechercheCommandes() {
  const { vise, saisie, taper, chercher } = useZone();
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);

  return (
    // Sans JavaScript, le formulaire mène à la même adresse
    <form
      role="search"
      action="/admin/commandes"
      method="get"
      onSubmit={(evenement) => {
        evenement.preventDefault();
        chercher(saisie);
      }}
      className="w-full @3xl/commandes:max-w-sm"
    >
      <label htmlFor={id} className="sr-only">
        Rechercher une commande
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          ref={champ}
          id={id}
          name="q"
          type="search"
          value={saisie}
          onChange={(evenement) => taper(evenement.target.value)}
          placeholder="Nom, e-mail, téléphone ou n° de commande"
          autoComplete="off"
          spellCheck={false}
          className="h-10 bg-card pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
        />
        {saisie ? (
          <button
            type="button"
            onClick={() => {
              chercher("");
              champ.current?.focus();
            }}
            className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Effacer la recherche</span>
          </button>
        ) : null}
      </div>
      {vise.onglet !== ONGLET_PAR_DEFAUT ? (
        <input type="hidden" name="statut" value={vise.onglet} />
      ) : null}
    </form>
  );
}

type PropsLienListe = Omit<ComponentProps<typeof Link>, "href" | "onClick"> & {
  // La vue de la liste où mène le lien
  cible: Partial<FiltresCommandes>;
  // Remonter en haut de la page : pour changer de page, pas pour un filtre
  defiler?: boolean;
};

// Lien vers une autre vue de la liste (page, recherche effacée…) : la liste
// actuelle s'estompe pendant le chargement, comme avec les onglets
export function LienListe({
  cible,
  defiler = false,
  ...props
}: PropsLienListe) {
  const { naviguer } = useZone();
  return (
    <Link
      href={adresseCommandes(cible)}
      scroll={defiler}
      onClick={(evenement) => {
        if (!clicOrdinaire(evenement)) return;
        evenement.preventDefault();
        naviguer(cible, { defiler });
      }}
      {...props}
    />
  );
}

// Sur la ligne cliquée, si le serveur tarde à ouvrir la commande. Il apparaît
// en fondu après 150 ms : rien ne clignote quand tout va vite.
export function IndicateurOuverture() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <LoaderCircle
      aria-hidden="true"
      className="ml-1.5 inline size-3.5 align-middle text-muted-foreground transition-opacity delay-150 duration-150 motion-safe:animate-spin starting:opacity-0"
    />
  );
}
