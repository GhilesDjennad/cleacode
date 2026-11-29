"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

type Etat = "repos" | "copie" | "echec";

// Durée d'affichage du retour, en millisecondes.
const DUREE_RETOUR = 2500;

type BoutonCopierProps = {
  texte: string;
  // Ce qui est copié, lu par les lecteurs d'écran : « l'adresse e-mail ».
  nom: string;
};

// Sans logiciel de messagerie installé, un lien mailto ne mène nulle part :
// l'adresse copiée se colle dans un webmail.
export function BoutonCopier({ texte, nom }: BoutonCopierProps) {
  const [etat, setEtat] = useState<Etat>("repos");

  useEffect(() => {
    if (etat === "repos") return;
    const minuteur = window.setTimeout(() => setEtat("repos"), DUREE_RETOUR);
    return () => window.clearTimeout(minuteur);
  }, [etat]);

  async function copier() {
    try {
      await navigator.clipboard.writeText(texte);
      setEtat("copie");
    } catch {
      // Presse-papiers refusé (page non sécurisée, autorisation…) : on le dit,
      // la sélection à la main reste possible.
      setEtat("echec");
    }
  }

  const Icone = etat === "copie" ? Check : Copy;

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={copier}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-card px-2.5 text-sm font-medium transition-[background-color,scale] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.96]"
      >
        <Icone aria-hidden="true" className="size-4" />
        Copier<span className="sr-only"> {nom}</span>
      </button>
      {/* Annoncé par les lecteurs d'écran à chaque changement */}
      <span role="status" className="text-sm text-muted-foreground">
        {etat === "copie" && "Copié"}
        {etat === "echec" && "Copie impossible"}
      </span>
    </span>
  );
}
