// Règles de l'annonce du site, communes au formulaire (navigateur) et à
// l'enregistrement (serveur).

import { ajouterJours, jourEnLettres, jourParis } from "@/lib/horaires";
import type { AnnonceSite } from "@/lib/types/annonce";

export const COLONNES_ANNONCE = "actif, message, ferme_du, ferme_au";

type LigneAnnonce = {
  actif: boolean;
  message: string | null;
  ferme_du: string | null;
  ferme_au: string | null;
};

// Une fermeture passée masque l'annonce : personne n'a à penser à la retirer
export function versAnnonce(ligne: LigneAnnonce): AnnonceSite {
  const terminee = ligne.ferme_au !== null && ligne.ferme_au < jourParis();
  return {
    actif: ligne.actif && !terminee,
    message: ligne.message,
    fermeDu: ligne.ferme_du,
    fermeAu: ligne.ferme_au,
  };
}

// Au-delà, le bandeau prend trop de place sur mobile
export const LIMITE_ANNONCE = 150;

// Le bandeau tient sur une ligne : retours à la ligne et espaces répétés
// deviennent de simples espaces.
export function normaliserMessage(message: string) {
  return message.replace(/\s+/g, " ").trim();
}

// En caractères visibles (un émoji compte pour un)
export function longueurMessage(message: string) {
  return Array.from(message).length;
}

export function caracteresEnTrop(message: string) {
  return Math.max(0, longueurMessage(message) - LIMITE_ANNONCE);
}

// Ce qui empêche de publier ce message, ou null. Une annonce masquée n'est
// pas affichée : son message n'a pas à respecter la limite (il sera vérifié
// à la prochaine publication).
export function problemeAnnonce(
  message: string,
  actif: boolean,
): string | null {
  if (!actif) return null;
  if (message === "") return "Écrivez le message à afficher.";
  const enTrop = caracteresEnTrop(message);
  if (enTrop > 0) {
    return `Raccourcissez le message : ${enTrop} caractère${enTrop > 1 ? "s" : ""} en trop.`;
  }
  return null;
}

export type ProblemeFermeture = { champ: "du" | "au"; message: string };

// Ce qui empêche de publier ces dates de fermeture, ou null. Vides, elles ne
// ferment rien.
export function problemeFermeture(
  du: string,
  au: string,
  actif: boolean,
): ProblemeFermeture | null {
  if (!actif || (du === "" && au === "")) return null;
  if (du === "")
    return { champ: "du", message: "Indiquez aussi le premier jour." };
  if (au < du)
    return { champ: "au", message: "Le dernier jour est avant le premier." };

  const aujourdhui = jourParis();
  if (au < aujourdhui)
    return {
      champ: "au",
      message:
        "Cette fermeture est passée : changez les dates, ou effacez-les.",
    };
  if (au > ajouterJours(aujourdhui, 366))
    return {
      champ: "au",
      message: "Vérifiez l'année : ce jour est dans plus d'un an.",
    };
  return null;
}

// Ce que fera le site avec ces dates
export function phraseFermeture(du: string, au: string) {
  return du === au
    ? `Le site affichera «\u00a0Fermé\u00a0» le ${jourEnLettres(du)}.`
    : `Le site affichera «\u00a0Fermé\u00a0» du ${jourEnLettres(du)} au ${jourEnLettres(au)} inclus.`;
}
