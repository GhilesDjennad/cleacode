"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

// Recherche d'adresses de la Base Adresse Nationale, servie par l'IGN
// (l'ancienne adresse api-adresse.data.gouv.fr a fermé fin janvier 2026).
const URL_RECHERCHE = "https://data.geopf.fr/geocodage/search";
const DELAI_SAISIE_MS = 300;
const LONGUEUR_MIN = 3;

export type AdresseChoisie = { rue: string; codePostal: string; ville: string };
type Suggestion = AdresseChoisie & { libelle: string };

function texte(objet: object, cle: string) {
  const valeur: unknown = Reflect.get(objet, cle);
  return typeof valeur === "string" ? valeur : undefined;
}

// Réponse GeoJSON de l'API : on garde les adresses et les rues (une commune
// seule mettrait son nom dans le champ « adresse »).
function lireSuggestions(donnees: unknown): Suggestion[] {
  if (typeof donnees !== "object" || donnees === null) return [];
  const resultats: unknown = Reflect.get(donnees, "features");
  if (!Array.isArray(resultats)) return [];
  return resultats.flatMap((resultat: unknown) => {
    if (typeof resultat !== "object" || resultat === null) return [];
    const proprietes: unknown = Reflect.get(resultat, "properties");
    if (typeof proprietes !== "object" || proprietes === null) return [];
    const libelle = texte(proprietes, "label");
    const rue = texte(proprietes, "name");
    const codePostal = texte(proprietes, "postcode");
    const ville = texte(proprietes, "city");
    if (texte(proprietes, "type") === "municipality") return [];
    if (!libelle || !rue || !codePostal || !ville) return [];
    return [{ libelle, rue, codePostal, ville }];
  });
}

type ChampAdresseProps = {
  id: string;
  valeur: string;
  invalide: boolean;
  decritPar?: string;
  className?: string;
  onSaisie: (rue: string) => void;
  onChoix: (adresse: AdresseChoisie) => void;
  onQuitter?: () => void;
};

// Champ « adresse » avec suggestions (combobox ARIA) : flèches pour parcourir,
// Entrée pour choisir, Échap pour fermer. La saisie libre reste possible, et
// le remplissage automatique du navigateur aussi (autocomplete).
export function ChampAdresse({
  id,
  valeur,
  invalide,
  decritPar,
  className,
  onSaisie,
  onChoix,
  onQuitter,
}: ChampAdresseProps) {
  const idListe = `${useId()}-suggestions`;
  const [recherche, setRecherche] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [ouverte, setOuverte] = useState(false);
  const [active, setActive] = useState(-1);
  const [annonce, setAnnonce] = useState("");

  // Une requête par pause dans la frappe ; la précédente est abandonnée
  useEffect(() => {
    if (recherche === null) return;
    const abandon = new AbortController();
    const minuteur = setTimeout(async () => {
      try {
        const reponse = await fetch(
          `${URL_RECHERCHE}?q=${encodeURIComponent(recherche)}&limit=5`,
          { signal: abandon.signal },
        );
        if (!reponse.ok)
          throw new Error(`Recherche d'adresse : ${reponse.status}`);
        const trouvees = lireSuggestions(await reponse.json());
        setSuggestions(trouvees);
        setOuverte(trouvees.length > 0);
        setActive(-1);
        setAnnonce(
          trouvees.length > 0
            ? `${trouvees.length} adresse${trouvees.length > 1 ? "s" : ""} proposée${trouvees.length > 1 ? "s" : ""}. Flèches haut et bas pour choisir.`
            : "",
        );
      } catch {
        // Service indisponible : la saisie libre suffit
        if (abandon.signal.aborted) return;
        setSuggestions([]);
        setOuverte(false);
      }
    }, DELAI_SAISIE_MS);
    return () => {
      clearTimeout(minuteur);
      abandon.abort();
    };
  }, [recherche]);

  function fermer() {
    setOuverte(false);
    setActive(-1);
  }

  function saisir(rue: string) {
    onSaisie(rue);
    if (rue.trim().length < LONGUEUR_MIN) {
      setRecherche(null);
      setSuggestions([]);
      fermer();
      return;
    }
    setRecherche(rue.trim());
  }

  function choisir(suggestion: Suggestion) {
    onChoix(suggestion);
    setRecherche(null);
    setSuggestions([]);
    fermer();
    setAnnonce(`Adresse choisie : ${suggestion.libelle}.`);
  }

  function auClavier(evenement: KeyboardEvent<HTMLInputElement>) {
    const nombre = suggestions.length;
    if (evenement.key === "ArrowDown" && nombre > 0) {
      evenement.preventDefault();
      setOuverte(true);
      setActive((rang) => (rang + 1) % nombre);
    } else if (evenement.key === "ArrowUp" && ouverte && nombre > 0) {
      evenement.preventDefault();
      setActive((rang) => (rang <= 0 ? nombre - 1 : rang - 1));
    } else if (evenement.key === "Enter" && ouverte && active >= 0) {
      // Entrée choisit la suggestion au lieu d'envoyer le formulaire
      const suggestion = suggestions[active];
      if (!suggestion) return;
      evenement.preventDefault();
      choisir(suggestion);
    } else if (evenement.key === "Escape" && ouverte) {
      evenement.preventDefault();
      fermer();
    }
  }

  return (
    <div className="relative">
      <input
        id={id}
        name="rue"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={ouverte}
        aria-controls={idListe}
        aria-activedescendant={
          ouverte && active >= 0 ? `${idListe}-${active}` : undefined
        }
        aria-invalid={invalide || undefined}
        aria-describedby={decritPar}
        autoComplete="address-line1"
        value={valeur}
        onChange={(evenement) => saisir(evenement.target.value)}
        onKeyDown={auClavier}
        onBlur={() => {
          fermer();
          onQuitter?.();
        }}
        className={className}
      />
      <ul
        id={idListe}
        role="listbox"
        aria-label="Adresses proposées"
        hidden={!ouverte}
        className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
      >
        {suggestions.map((suggestion, rang) => (
          <li
            key={`${rang}-${suggestion.libelle}`}
            id={`${idListe}-${rang}`}
            role="option"
            aria-selected={rang === active}
            // Le clic ne doit pas d'abord retirer le focus du champ
            onMouseDown={(evenement) => evenement.preventDefault()}
            onClick={() => choisir(suggestion)}
            onMouseEnter={() => setActive(rang)}
            className={cn(
              "flex cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-sm",
              rang === active && "bg-accent text-accent-foreground",
            )}
          >
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <span className="min-w-0">
              <span className="font-medium">{suggestion.rue}</span>{" "}
              <span className="text-muted-foreground">
                {suggestion.codePostal} {suggestion.ville}
              </span>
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
