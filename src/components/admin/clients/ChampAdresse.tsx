"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";
import { LoaderCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { pluriel } from "@/lib/admin/fichesClients";
import { cn } from "@/lib/utils";

// Le service de géocodage de l'IGN (Géoplateforme), qui a remplacé l'API
// Adresse (api-adresse.data.gouv.fr) fin janvier 2026 : mêmes paramètres,
// mêmes réponses. Adresses françaises seulement.
const SERVICE = "https://data.geopf.fr/geocodage/search/";
const LONGUEUR_MINIMUM = 3;
const DELAI_FRAPPE = 250;
const NOMBRE_SUGGESTIONS = 5;

export type SuggestionAdresse = {
  // Numéro et voie (ou lieu-dit)
  voie: string;
  codePostal: string;
  ville: string;
};

type Props = {
  id: string;
  ref?: Ref<HTMLInputElement>;
  valeur: string;
  onChange: (valeur: string) => void;
  onChoisir: (suggestion: SuggestionAdresse) => void;
  // Faux hors de France : le service ne connaît que les adresses françaises
  suggestions: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

// Un champ de saisie avec des adresses proposées pendant la frappe (motif
// « combobox » de l'ARIA) : le focus reste dans le champ, les flèches
// parcourent la liste, Entrée choisit, Échap la referme. Sans réponse du
// service, c'est un champ ordinaire.
export function ChampAdresse({
  id,
  ref,
  valeur,
  onChange,
  onChoisir,
  suggestions: active,
  ...aria
}: Props) {
  const idListe = useId();
  const [recherche, setRecherche] = useState<string | null>(null);
  const [proposees, setProposees] = useState<SuggestionAdresse[]>([]);
  const [ouverte, setOuverte] = useState(false);
  const [indexActif, setIndexActif] = useState(-1);
  const [chargement, setChargement] = useState(false);
  const [annonce, setAnnonce] = useState("");
  const focalise = useRef(false);

  // Les adresses sont demandées à la pause de la frappe ; une réponse arrivée
  // après une nouvelle frappe est ignorée
  useEffect(() => {
    if (recherche === null || !active) return;
    const controleur = new AbortController();
    const minuteur = setTimeout(async () => {
      setChargement(true);
      try {
        const parametres = new URLSearchParams({
          q: recherche,
          limit: String(NOMBRE_SUGGESTIONS + 3),
          autocomplete: "1",
        });
        const reponse = await fetch(`${SERVICE}?${parametres}`, {
          signal: controleur.signal,
        });
        if (!reponse.ok) throw new Error(`Géocodage : ${reponse.status}`);
        const liste = lireSuggestions(await reponse.json());
        setProposees(liste);
        setIndexActif(-1);
        setOuverte(liste.length > 0 && focalise.current);
        setAnnonce(
          liste.length > 0
            ? `${pluriel(liste.length, "adresse proposée", "adresses proposées")}. Flèches haut et bas pour les parcourir, Entrée pour choisir.`
            : "Aucune adresse proposée.",
        );
      } catch {
        // Service indisponible : l'adresse se saisit à la main
        if (!controleur.signal.aborted) {
          setProposees([]);
          setOuverte(false);
        }
      } finally {
        if (!controleur.signal.aborted) setChargement(false);
      }
    }, DELAI_FRAPPE);
    return () => {
      clearTimeout(minuteur);
      controleur.abort();
    };
  }, [recherche, active]);

  // La liste qui s'ouvre est entièrement visible : le panneau défile au besoin
  const liste = useRef<HTMLUListElement>(null);
  const affichee = active && ouverte && proposees.length > 0;
  useEffect(() => {
    if (affichee) liste.current?.scrollIntoView({ block: "nearest" });
  }, [affichee]);

  // L'option active reste visible dans la liste
  useEffect(() => {
    if (ouverte && indexActif >= 0) {
      document
        .getElementById(`${idListe}-${indexActif}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [idListe, indexActif, ouverte]);

  function fermer() {
    setOuverte(false);
    setIndexActif(-1);
  }

  function changer(texte: string) {
    onChange(texte);
    if (texte.trim().length >= LONGUEUR_MINIMUM) {
      setRecherche(texte.trim());
    } else {
      setRecherche(null);
      setProposees([]);
      setChargement(false);
      fermer();
    }
  }

  function choisir(suggestion: SuggestionAdresse) {
    onChoisir(suggestion);
    setRecherche(null);
    setProposees([]);
    fermer();
    setAnnonce(
      `Adresse choisie\u00a0: ${suggestion.voie}, ${suggestion.codePostal} ${suggestion.ville}. Code postal et ville remplis.`,
    );
  }

  function clavier(evenement: KeyboardEvent<HTMLInputElement>) {
    const nombre = proposees.length;
    if (evenement.key === "ArrowDown" || evenement.key === "ArrowUp") {
      if (nombre === 0) return;
      evenement.preventDefault();
      const bas = evenement.key === "ArrowDown";
      if (!ouverte) {
        setOuverte(true);
        setIndexActif(bas ? 0 : nombre - 1);
        return;
      }
      setIndexActif((actuel) =>
        bas ? (actuel + 1) % nombre : actuel <= 0 ? nombre - 1 : actuel - 1,
      );
    } else if (evenement.key === "Enter" && ouverte && indexActif >= 0) {
      // Entrée choisit l'adresse, sans envoyer le formulaire
      evenement.preventDefault();
      const suggestion = proposees[indexActif];
      if (suggestion) choisir(suggestion);
    } else if (evenement.key === "Escape" && ouverte) {
      // Échap ferme la liste, et seulement elle : le panneau reste ouvert
      evenement.preventDefault();
      evenement.stopPropagation();
      fermer();
    }
  }

  return (
    <div className="relative">
      <Input
        ref={ref}
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={affichee}
        aria-controls={idListe}
        aria-activedescendant={
          affichee && indexActif >= 0 ? `${idListe}-${indexActif}` : undefined
        }
        {...aria}
        value={valeur}
        onChange={(evenement) => changer(evenement.target.value)}
        onKeyDown={clavier}
        onFocus={() => {
          focalise.current = true;
        }}
        onBlur={() => {
          focalise.current = false;
          fermer();
        }}
        autoComplete="off"
        spellCheck={false}
        className={cn("h-9", chargement && "pr-9")}
      />
      {chargement ? (
        <LoaderCircle
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground motion-safe:animate-spin"
          aria-hidden="true"
        />
      ) : null}
      <ul
        ref={liste}
        id={idListe}
        role="listbox"
        aria-label="Adresses proposées"
        hidden={!affichee}
        className="absolute inset-x-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
      >
        {proposees.map((suggestion, index) => (
          <li
            key={`${suggestion.voie}-${suggestion.codePostal}-${suggestion.ville}`}
            id={`${idListe}-${index}`}
            role="option"
            aria-selected={index === indexActif}
            // Le clic ne doit pas retirer le focus du champ
            onMouseDown={(evenement) => evenement.preventDefault()}
            onMouseMove={() => setIndexActif(index)}
            onClick={() => choisir(suggestion)}
            className="cursor-pointer rounded-md px-2.5 py-2 text-sm aria-selected:bg-accent aria-selected:text-accent-foreground"
          >
            <span className="block font-medium">{suggestion.voie}</span>
            <span className="block text-xs text-muted-foreground">
              {suggestion.codePostal} {suggestion.ville}
            </span>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>
    </div>
  );
}

// Les adresses de la réponse (GeoJSON), lues prudemment : numéros et voies
// seulement (une commune seule ne remplit pas la ligne d'adresse), sans doublon
function lireSuggestions(reponse: unknown): SuggestionAdresse[] {
  if (!estObjet(reponse) || !Array.isArray(reponse.features)) return [];
  const vues = new Set<string>();
  const suggestions: SuggestionAdresse[] = [];
  for (const element of reponse.features) {
    const proprietes: unknown = estObjet(element) ? element.properties : null;
    if (!estObjet(proprietes)) continue;
    const { name: voie, postcode: codePostal, city: ville, type } = proprietes;
    if (
      typeof voie !== "string" ||
      typeof codePostal !== "string" ||
      typeof ville !== "string"
    )
      continue;
    if (type === "municipality") continue;
    const cle = `${voie}|${codePostal}|${ville}`;
    if (vues.has(cle)) continue;
    vues.add(cle);
    suggestions.push({ voie, codePostal, ville });
    if (suggestions.length === NOMBRE_SUGGESTIONS) break;
  }
  return suggestions;
}

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
  return typeof valeur === "object" && valeur !== null;
}
