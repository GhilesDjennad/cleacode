"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type RefObject,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDown, Phone, Search, SearchX, X } from "lucide-react";
import { KeyCard } from "@/components/catalogue/KeyCard";
import {
  classesGrille,
  classesLigneNombre,
  classesPage,
  classesPanneau,
  EnTeteCatalogue,
} from "@/components/catalogue/GabaritCatalogue";
import { LienBouton } from "@/components/commun/LienBouton";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { buttonVariants } from "@/components/ui/button";
import { useClientConnecte } from "@/hooks/useClientConnecte";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import {
  filtrerCles,
  indexerCles,
  listerMarques,
  normaliser,
  type Marque,
} from "@/lib/catalogue/recherche";
import { memoriserRetourCatalogue } from "@/lib/catalogue/retourCatalogue";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { cn } from "@/lib/utils";

// Clés affichées au départ, puis à chaque « Afficher plus »
const CLES_PAR_LOT = 24;

// Les lecteurs d'écran annoncent le nombre de résultats une fois la frappe
// arrêtée : une annonce par recherche, pas une par lettre.
const DELAI_ANNONCE_MS = 700;

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// Anneau blanc décalé sur le bleu : visible autour des boutons comme sur le fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

const champ =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-background text-base transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type Etat = { recherche: string; marque: string; lots: number };

// « ?page=3 » : trois lots affichés. Une valeur absurde revient au premier.
function lireLots(valeur: string | null) {
  const lots = Math.floor(Number(valeur));
  return Number.isFinite(lots) && lots > 1 ? lots : 1;
}

function adresse(chemin: string, { recherche, marque, lots }: Etat) {
  const parametres = new URLSearchParams();
  if (recherche.trim()) parametres.set("q", recherche.trim());
  if (marque) parametres.set("marque", marque);
  if (lots > 1) parametres.set("page", String(lots));
  const requete = parametres.toString();
  return requete ? `${chemin}?${requete}` : chemin;
}

function compterCles(nombre: number) {
  return `${nombre} ${nombre > 1 ? "clés" : "clé"}`;
}

function decrireNombre(nombre: number, filtre: boolean) {
  if (!filtre) return `${compterCles(nombre)} au catalogue`;
  if (nombre === 0) return "Aucune clé trouvée";
  return `${compterCles(nombre)} ${nombre > 1 ? "trouvées" : "trouvée"}`;
}

type CatalogueClientProps = {
  cles: CleBrevetee[];
};

export function CatalogueClient({ cles }: CatalogueClientProps) {
  const parametres = useSearchParams();
  const chemin = usePathname();
  const { estPro } = useClientConnecte();

  // L'adresse donne l'état de départ (lien partagé, retour depuis une fiche).
  // Ensuite, chaque changement la réécrit, sans recharger la page.
  const [recherche, setRecherche] = useState(() => parametres.get("q") ?? "");
  const [marque, setMarque] = useState(() => parametres.get("marque") ?? "");
  const [lots, setLots] = useState(() => lireLots(parametres.get("page")));

  const index = useMemo(() => indexerCles(cles), [cles]);
  const marques = useMemo(() => listerMarques(cles), [cles]);
  // Une marque inconnue dans l'adresse (vieux lien, faute de frappe) est ignorée
  const marqueValide =
    marques.find(({ nom }) => normaliser(nom) === normaliser(marque))?.nom ??
    "";
  const resultats = useMemo(
    () => filtrerCles(index, { recherche, marque: marqueValide }),
    [index, recherche, marqueValide],
  );

  const lotsMax = Math.max(1, Math.ceil(resultats.length / CLES_PAR_LOT));
  const lotsAffiches = Math.min(lots, lotsMax);
  const visibles = resultats.slice(0, lotsAffiches * CLES_PAR_LOT);
  const prochainLot = Math.min(
    CLES_PAR_LOT,
    resultats.length - visibles.length,
  );
  const filtre = recherche.trim() !== "" || marqueValide !== "";
  const nombre = decrireNombre(resultats.length, filtre);
  const criteres = [
    recherche.trim() && `pour « ${recherche.trim()} »`,
    marqueValide && `chez ${marqueValide}`,
  ]
    .filter(Boolean)
    .join(" ");

  const champRef = useRef<HTMLInputElement>(null);
  const listeRef = useRef<HTMLUListElement>(null);
  const rangAFocaliser = useRef<number | null>(null);
  const aCherche = useRef(false);
  const [annonce, setAnnonce] = useState("");

  // La fiche d'une clé ramène ici avec la même recherche (« Retour au catalogue »)
  useEffect(() => {
    memoriserRetourCatalogue(
      adresse(chemin, { recherche, marque: marqueValide, lots: lotsAffiches }),
    );
  }, [chemin, recherche, marqueValide, lotsAffiches]);

  // Rien n'est annoncé à l'arrivée sur la page, seulement après une recherche
  useEffect(() => {
    if (!aCherche.current) return;
    const minuteur = window.setTimeout(
      () => setAnnonce(criteres ? `${nombre} ${criteres}` : nombre),
      DELAI_ANNONCE_MS,
    );
    return () => window.clearTimeout(minuteur);
  }, [nombre, criteres]);

  // Après « Afficher plus », le clavier reprend sur la première nouvelle clé
  useEffect(() => {
    const rang = rangAFocaliser.current;
    if (rang === null) return;
    rangAFocaliser.current = null;
    listeRef.current
      ?.querySelectorAll<HTMLAnchorElement>(":scope > li > a")
      [rang]?.focus();
  }, [lotsAffiches]);

  function appliquer(suivant: Etat) {
    setRecherche(suivant.recherche);
    setMarque(suivant.marque);
    setLots(suivant.lots);
    // replaceState : Next.js met à jour useSearchParams sans requête au
    // serveur, et l'historique ne garde pas une entrée par lettre tapée.
    window.history.replaceState(null, "", adresse(chemin, suivant));
  }

  function chercher(valeur: string) {
    aCherche.current = true;
    appliquer({ recherche: valeur, marque: marqueValide, lots: 1 });
  }

  function choisirMarque(valeur: string) {
    aCherche.current = true;
    appliquer({ recherche, marque: valeur, lots: 1 });
  }

  function effacerRecherche() {
    chercher("");
    champRef.current?.focus();
  }

  function toutAfficher() {
    aCherche.current = true;
    appliquer({ recherche: "", marque: "", lots: 1 });
    champRef.current?.focus();
  }

  function afficherPlus(evenement: MouseEvent<HTMLAnchorElement>) {
    // Ctrl, Cmd ou Maj + clic : le lien s'ouvre ailleurs, comme tout lien
    if (
      evenement.button !== 0 ||
      evenement.metaKey ||
      evenement.ctrlKey ||
      evenement.shiftKey ||
      evenement.altKey
    ) {
      return;
    }
    evenement.preventDefault();
    rangAFocaliser.current = visibles.length;
    appliquer({ recherche, marque: marqueValide, lots: lotsAffiches + 1 });
  }

  return (
    <main id="contenu" className={classesPage}>
      <EnTeteCatalogue />

      <BarreRecherche
        champRef={champRef}
        recherche={recherche}
        marque={marqueValide}
        marques={marques}
        total={cles.length}
        onRecherche={chercher}
        onMarque={choisirMarque}
        onEffacer={effacerRecherche}
      />

      <section aria-labelledby="titre-resultats">
        <div className={classesLigneNombre}>
          <h2
            id="titre-resultats"
            className="text-sm font-medium text-muted-foreground"
          >
            {nombre}
          </h2>
          {filtre && (
            <button
              type="button"
              onClick={toutAfficher}
              className="rounded-sm text-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Voir toutes les clés
            </button>
          )}
        </div>
        <p role="status" className="sr-only">
          {annonce}
        </p>

        {visibles.length > 0 ? (
          <ul ref={listeRef} role="list" className={classesGrille}>
            {visibles.map((cle) => (
              <li key={cle.reference}>
                <KeyCard cle={cle} estPro={estPro} />
              </li>
            ))}
          </ul>
        ) : (
          <AucunResultat
            recherche={recherche.trim()}
            marque={marqueValide}
            onEffacerRecherche={effacerRecherche}
            onToutesMarques={() => choisirMarque("")}
          />
        )}

        {prochainLot > 0 && (
          <div className="mt-10 flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-muted-foreground">
              {compterCles(visibles.length)} affichées sur {resultats.length}
            </p>
            {/* Proportion déjà vue ; le texte au-dessus dit la même chose */}
            <div
              aria-hidden="true"
              className="h-1 w-40 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: `${(visibles.length / resultats.length) * 100}%`,
                }}
              />
            </div>
            {/* Un vrai lien (?page=2) : lisible par les robots et sans JavaScript */}
            <a
              href={adresse(chemin, {
                recherche,
                marque: marqueValide,
                lots: lotsAffiches + 1,
              })}
              onClick={afficherPlus}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "mt-1 h-11 px-6",
                pression,
              )}
            >
              Afficher {compterCles(prochainLot)} de plus
            </a>
          </div>
        )}
      </section>

      <AideCatalogue />
    </main>
  );
}

type BarreRechercheProps = {
  champRef: RefObject<HTMLInputElement | null>;
  recherche: string;
  marque: string;
  marques: Marque[];
  total: number;
  onRecherche: (valeur: string) => void;
  onMarque: (valeur: string) => void;
  onEffacer: () => void;
};

// Pas de bouton « Chercher » : la liste suit la frappe. Le formulaire garde
// Entrée, qui ferme le clavier sur téléphone pour laisser voir les résultats.
function BarreRecherche({
  champRef,
  recherche,
  marque,
  marques,
  total,
  onRecherche,
  onMarque,
  onEffacer,
}: BarreRechercheProps) {
  function valider(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (window.matchMedia("(pointer: coarse)").matches) {
      champRef.current?.blur();
    }
  }

  return (
    <form
      role="search"
      aria-label="Rechercher dans le catalogue"
      onSubmit={valider}
      className={classesPanneau}
    >
      <div>
        <label htmlFor="recherche-cle" className="block text-sm font-medium">
          Rechercher une clé
        </label>
        <div className="relative mt-2">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={champRef}
            id="recherche-cle"
            type="search"
            value={recherche}
            onChange={(evenement) => onRecherche(evenement.target.value)}
            placeholder="Marque, modèle ou référence"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            // La croix native de Chrome et Safari est remplacée par la nôtre
            className={cn(
              champ,
              "pr-11 pl-10 [&::-webkit-search-cancel-button]:appearance-none",
            )}
          />
          {recherche && (
            <button
              type="button"
              onClick={onEffacer}
              aria-label="Effacer la recherche"
              className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="marque-cle" className="block text-sm font-medium">
          Marque
        </label>
        {/* Liste native : le sélecteur du téléphone, et la frappe d'une lettre
            pour sauter à une marque sur ordinateur */}
        <div className="relative mt-2">
          <select
            id="marque-cle"
            value={marque}
            onChange={(evenement) => onMarque(evenement.target.value)}
            className={cn(champ, "appearance-none pr-10 pl-3")}
          >
            <option value="">Toutes les marques ({total})</option>
            {marques.map(({ nom, nombre }) => (
              <option key={nom} value={nom}>
                {nom} ({nombre})
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
      </div>
    </form>
  );
}

type AucunResultatProps = {
  recherche: string;
  marque: string;
  onEffacerRecherche: () => void;
  onToutesMarques: () => void;
};

// Jamais une impasse : chaque critère se retire d'un clic, et le bloc
// « Votre clé n'est pas dans le catalogue ? » suit juste en dessous.
function AucunResultat({
  recherche,
  marque,
  onEffacerRecherche,
  onToutesMarques,
}: AucunResultatProps) {
  const bouton = cn(
    buttonVariants({ variant: "outline", size: "lg" }),
    "h-11 px-5",
    pression,
  );

  return (
    <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed px-6 py-12 text-center sm:py-16">
      <SearchX
        aria-hidden="true"
        className="size-10 text-muted-foreground/60"
      />
      <p className="mt-4 text-lg font-semibold text-balance">
        Aucune clé ne correspond à{" "}
        {recherche ? <>«&nbsp;{recherche}&nbsp;»</> : "votre recherche"}
        {marque && <> chez {marque}</>}.
      </p>
      <p className="mt-2 max-w-md text-pretty text-muted-foreground">
        Vérifiez l&apos;orthographe, ou cherchez seulement la marque inscrite
        sur votre clé.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {recherche && (
          <button type="button" onClick={onEffacerRecherche} className={bouton}>
            Effacer la recherche
          </button>
        )}
        {marque && (
          <button type="button" onClick={onToutesMarques} className={bouton}>
            Toutes les marques
          </button>
        )}
      </div>
    </div>
  );
}

// Le bloc bleu de la page : le recours quand la clé n'est pas listée.
function AideCatalogue() {
  return (
    <aside
      aria-labelledby="titre-aide"
      className="mt-16 flex flex-col gap-6 rounded-2xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 sm:py-10 md:flex-row md:items-center md:justify-between md:gap-10"
    >
      <div className="max-w-xl">
        <h2
          id="titre-aide"
          className="text-xl font-semibold tracking-tight text-balance sm:text-2xl"
        >
          Votre clé n&apos;est pas dans le catalogue&nbsp;?
        </h2>
        <p className="mt-2 text-pretty text-primary-foreground/80">
          Appelez la boutique&nbsp;: nous vous dirons si nous pouvons la
          reproduire.
        </p>
      </div>
      <div className="flex flex-col items-start gap-3 md:items-end">
        <LienBouton
          href={`tel:${CONTACT_BOUTIQUE.telephone}`}
          variant="secondary"
          size="lg"
          className={cn(
            "h-12 gap-2 px-6 text-base tabular-nums has-data-[icon=inline-start]:pl-5",
            focusSurBleu,
            pression,
          )}
        >
          <Phone aria-hidden="true" data-icon="inline-start" />
          {CONTACT_BOUTIQUE.telephoneAffiche}
        </LienBouton>
        <div className="min-h-7">
          <StatutOuverture />
        </div>
      </div>
    </aside>
  );
}
