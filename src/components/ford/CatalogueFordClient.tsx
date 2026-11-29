"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Phone, Search, SearchX, X } from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import {
  classesLigneNombre,
  classesPage,
  classesRecherche,
  classesTableau,
  EnTeteCatalogueFord,
  IntitulesColonnes,
} from "@/components/ford/GabaritFord";
import { LigneCatalogueFord } from "@/components/ford/LigneCatalogueFord";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { buttonVariants } from "@/components/ui/button";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { useCartFord } from "@/lib/ford/CartFordContext";
import { chercher, indexer } from "@/lib/ford/rechercheFord";
import { memoriserRetourCatalogueFord } from "@/lib/ford/retourCatalogueFord";
import type { CleFord } from "@/lib/types/cle-ford";
import { cn } from "@/lib/utils";

// Les lecteurs d'écran annoncent le nombre de résultats une fois la frappe
// arrêtée : une annonce par recherche, pas une par lettre
const DELAI_ANNONCE_MS = 700;

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// Anneau blanc décalé sur le bleu : visible autour des boutons comme sur le fond
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

const champ =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-background text-base transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function compterCles(nombre: number) {
  return `${nombre} clé${nombre > 1 ? "s" : ""}`;
}

// « /catalogue-ford?q=1063685 » : la recherche se partage et survit au retour
function adresse(chemin: string, recherche: string) {
  const texte = recherche.trim();
  return texte ? `${chemin}?${new URLSearchParams({ q: texte })}` : chemin;
}

type CatalogueFordClientProps = {
  cles: CleFord[];
};

export function CatalogueFordClient({ cles }: CatalogueFordClientProps) {
  const chemin = usePathname();
  const parametres = useSearchParams();
  const { lignes, ajouter } = useCartFord();

  // La recherche part de l'adresse (lien partagé, retour depuis une fiche)
  const rechercheAdresse = parametres.get("q") ?? "";
  const [recherche, setRecherche] = useState(rechercheAdresse);
  // L'adresse change aussi quand on écrit la recherche : seule une adresse
  // différente de la saisie (clic sur le logo, par exemple) la remplace
  const [adresseConnue, setAdresseConnue] = useState(rechercheAdresse);
  if (rechercheAdresse !== adresseConnue) {
    setAdresseConnue(rechercheAdresse);
    if (rechercheAdresse !== recherche.trim()) setRecherche(rechercheAdresse);
  }

  const champRef = useRef<HTMLInputElement>(null);
  const aCherche = useRef(false);
  const [annonce, setAnnonce] = useState("");
  const [annonceAjout, setAnnonceAjout] = useState("");

  const index = useMemo(() => indexer(cles), [cles]);
  const resultats = useMemo(
    () => chercher(index, recherche),
    [index, recherche],
  );
  const enCommande = useMemo(
    () => new Map(lignes.map((ligne) => [ligne.produit.id, ligne.quantite])),
    [lignes],
  );

  const texteRecherche = recherche.trim();
  const nombre =
    resultats.length > 0 ? compterCles(resultats.length) : "Aucune clé";
  const annonceResultats = texteRecherche
    ? `${nombre} pour « ${texteRecherche} »`
    : nombre;

  // « Retour au catalogue », sur la fiche, ramène à cette recherche
  useEffect(() => {
    memoriserRetourCatalogueFord(adresse(chemin, recherche));
  }, [chemin, recherche]);

  useEffect(() => {
    if (!aCherche.current) return;
    const minuteur = window.setTimeout(
      () => setAnnonce(annonceResultats),
      DELAI_ANNONCE_MS,
    );
    return () => window.clearTimeout(minuteur);
  }, [annonceResultats]);

  function chercherCle(valeur: string) {
    aCherche.current = true;
    setRecherche(valeur);
    // replaceState : Next.js met à jour useSearchParams sans requête au
    // serveur, et l'historique ne garde pas une entrée par lettre tapée
    window.history.replaceState(null, "", adresse(chemin, valeur));
  }

  function effacerRecherche() {
    chercherCle("");
    champRef.current?.focus();
  }

  function ajouterCle(cle: CleFord, quantite: number) {
    ajouter(cle, quantite);
    const total = (enCommande.get(cle.id) ?? 0) + quantite;
    setAnnonceAjout(
      `Ajouté à votre commande : ${quantite} × ${cle.referenceCleacode}. Total pour cette référence : ${total}.`,
    );
  }

  return (
    <main id="contenu" className={classesPage}>
      <EnTeteCatalogueFord />

      <BarreRecherche
        champRef={champRef}
        recherche={recherche}
        onRecherche={chercherCle}
        onEffacer={effacerRecherche}
      />

      <p role="status" className="sr-only">
        {annonce}
      </p>
      <p role="status" className="sr-only">
        {annonceAjout}
      </p>

      <section aria-labelledby="nombre-cles">
        <div className={classesLigneNombre}>
          <h2
            id="nombre-cles"
            className="text-sm font-medium text-muted-foreground"
          >
            {nombre}
            {texteRecherche && <> pour «&nbsp;{texteRecherche}&nbsp;»</>}
          </h2>
        </div>

        {resultats.length > 0 ? (
          <div className={classesTableau}>
            <IntitulesColonnes />
            <ul className="divide-y">
              {resultats.map(({ cle, trouvees }) => (
                <li key={cle.id}>
                  <LigneCatalogueFord
                    cle={cle}
                    trouvees={trouvees}
                    enCommande={enCommande.get(cle.id) ?? 0}
                    onAjouter={ajouterCle}
                  />
                </li>
              ))}
            </ul>
          </div>
        ) : cles.length === 0 ? (
          <CatalogueVide />
        ) : (
          <AucunResultat
            recherche={texteRecherche}
            onEffacer={effacerRecherche}
          />
        )}
      </section>

      <AideCatalogue />
    </main>
  );
}

type BarreRechercheProps = {
  champRef: RefObject<HTMLInputElement | null>;
  recherche: string;
  onRecherche: (valeur: string) => void;
  onEffacer: () => void;
};

// Résultats à chaque lettre : pas de bouton « Chercher » à viser
function BarreRecherche({
  champRef,
  recherche,
  onRecherche,
  onEffacer,
}: BarreRechercheProps) {
  function valider(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    // Sur téléphone, Entrée range le clavier pour montrer les résultats
    if (window.matchMedia("(pointer: coarse)").matches) {
      champRef.current?.blur();
    }
  }

  return (
    <form
      role="search"
      aria-label="Rechercher dans le catalogue FORD"
      onSubmit={valider}
      className={classesRecherche}
    >
      <label htmlFor="recherche-ford" className="block text-sm font-medium">
        Rechercher une clé
      </label>
      <div className="relative mt-2">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={champRef}
          id="recherche-ford"
          type="search"
          value={recherche}
          onChange={(evenement) => onRecherche(evenement.target.value)}
          placeholder="Référence ou désignation"
          aria-describedby="aide-recherche-ford"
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
      <p
        id="aide-recherche-ford"
        className="mt-2 text-sm text-muted-foreground"
      >
        Une partie de la référence suffit, avec ou sans espaces ni tirets.
      </p>
    </form>
  );
}

// Jamais une impasse : la recherche s'efface d'un clic, et le bloc « Une
// référence n'est pas dans le catalogue ? » suit juste en dessous
function AucunResultat({
  recherche,
  onEffacer,
}: {
  recherche: string;
  onEffacer: () => void;
}) {
  return (
    <div className="mt-3 flex flex-col items-center rounded-xl border border-dashed px-6 py-12 text-center sm:py-16">
      <SearchX
        aria-hidden="true"
        className="size-10 text-muted-foreground/60"
      />
      <p className="mt-4 text-lg font-semibold text-balance">
        Aucune clé ne correspond à «&nbsp;{recherche}&nbsp;».
      </p>
      <p className="mt-2 max-w-md text-pretty text-muted-foreground">
        Vérifiez la référence, ou n&apos;en tapez qu&apos;une partie.
      </p>
      <button
        type="button"
        onClick={onEffacer}
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "mt-6 h-11 px-5",
          pression,
        )}
      >
        Effacer la recherche
      </button>
    </div>
  );
}

function CatalogueVide() {
  return (
    <div className="mt-3 rounded-xl border border-dashed px-6 py-12 text-center sm:py-16">
      <p className="text-lg font-semibold text-balance">
        Le catalogue ne contient aucune clé pour le moment.
      </p>
      <p className="mt-2 text-pretty text-muted-foreground">
        Appelez la boutique pour passer votre commande.
      </p>
    </div>
  );
}

// Le bloc bleu de la page : le recours quand une référence manque
function AideCatalogue() {
  return (
    <aside
      aria-labelledby="titre-aide-ford"
      className="mt-12 flex flex-col gap-6 rounded-2xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 sm:py-10 md:flex-row md:items-center md:justify-between md:gap-10"
    >
      <div className="max-w-xl">
        <h2
          id="titre-aide-ford"
          className="text-xl font-semibold tracking-tight text-balance sm:text-2xl"
        >
          Une référence n&apos;est pas dans le catalogue&nbsp;?
        </h2>
        <p className="mt-2 text-pretty text-primary-foreground/80">
          Appelez la boutique&nbsp;: nous vous dirons si nous pouvons la
          fournir.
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
