"use client";

import { useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

// La limite de creerCommandeFord : de 1 à 999 par référence
export const QUANTITE_MAX = 999;

const tailles = {
  // 44 px sur mobile, 40 px dès lg (lignes du catalogue, panneau)
  normale: { cadre: "h-11 lg:h-10", bouton: "w-11 lg:w-10", champ: "w-12" },
  // À côté du grand bouton de la fiche
  grande: { cadre: "h-12", bouton: "w-12", champ: "w-14" },
};

type ChampQuantiteProps = {
  quantite: number;
  // Appelé à chaque valeur valide, déjà ramenée entre 1 et max
  onQuantite: (quantite: number) => void;
  // Pour les libellés : « Quantité, FO21T3 »
  nom: string;
  max?: number;
  id?: string;
  // Vrai quand un <label htmlFor={id}> visible nomme déjà le champ
  libelleVisible?: boolean;
  disabled?: boolean;
  taille?: keyof typeof tailles;
  className?: string;
};

// Le champ se tape librement (une commande de 20 clés ne se fait pas en 20
// clics) ; les boutons et les flèches du clavier ajoutent ou retirent un.
export function ChampQuantite({
  quantite,
  onQuantite,
  nom,
  max = QUANTITE_MAX,
  id,
  libelleVisible = false,
  disabled = false,
  taille = "normale",
  className,
}: ChampQuantiteProps) {
  // Ce qui est tapé, tant que ce n'est pas une quantité valide (champ vidé
  // pour retaper) ; null : le champ montre la quantité
  const [saisie, setSaisie] = useState<string | null>(null);
  // Une quantité changée ailleurs (ajout à la commande) remplace la saisie
  const [connue, setConnue] = useState(quantite);
  if (quantite !== connue) {
    setConnue(quantite);
    setSaisie(null);
  }

  const borne = Math.max(1, max);
  const classes = tailles[taille];

  function changer(valeur: number) {
    setSaisie(null);
    onQuantite(Math.min(borne, Math.max(1, valeur)));
  }

  function taper(evenement: ChangeEvent<HTMLInputElement>) {
    const chiffres = evenement.target.value.replace(/\D/g, "").slice(0, 3);
    const valeur = Number(chiffres);
    if (chiffres !== "" && valeur >= 1) changer(valeur);
    else setSaisie(chiffres);
  }

  // Les touches d'un champ numérique : flèches (±1), pages (±10), début et fin
  function quantiteDeTouche(touche: string) {
    switch (touche) {
      case "ArrowUp":
        return quantite + 1;
      case "ArrowDown":
        return quantite - 1;
      case "PageUp":
        return quantite + 10;
      case "PageDown":
        return quantite - 10;
      case "Home":
        return 1;
      case "End":
        return borne;
      default:
        return null;
    }
  }

  function toucher(evenement: KeyboardEvent<HTMLInputElement>) {
    const cible = quantiteDeTouche(evenement.key);
    if (cible === null) return;
    evenement.preventDefault();
    changer(cible);
  }

  const bouton = cn(
    "flex shrink-0 items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:text-muted-foreground/50",
    classes.bouton,
  );

  return (
    <div
      className={cn(
        // Le contour est un outline : il ne prend pas de place, et les boutons
        // gardent toute la hauteur (44 px)
        "inline-flex shrink-0 items-stretch overflow-hidden rounded-lg bg-background shadow-xs outline -outline-offset-1 outline-input",
        disabled && "opacity-60",
        classes.cadre,
        className,
      )}
    >
      <button
        type="button"
        onClick={() => changer(quantite - 1)}
        disabled={disabled || quantite <= 1}
        aria-label={`Diminuer la quantité, ${nom}`}
        className={bouton}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        role="spinbutton"
        aria-label={libelleVisible ? undefined : `Quantité, ${nom}`}
        aria-valuemin={1}
        aria-valuemax={borne}
        aria-valuenow={quantite}
        value={saisie ?? String(quantite)}
        onChange={taper}
        onKeyDown={toucher}
        // Champ quitté vide : la dernière quantité valide revient
        onBlur={() => setSaisie(null)}
        onFocus={(evenement) => evenement.target.select()}
        disabled={disabled}
        className={cn(
          "min-w-0 border-x border-input bg-transparent text-center text-base font-medium tabular-nums focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed",
          classes.champ,
        )}
      />
      <button
        type="button"
        onClick={() => changer(quantite + 1)}
        disabled={disabled || quantite >= borne}
        aria-label={`Augmenter la quantité, ${nom}`}
        className={bouton}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
