import { notFound } from "next/navigation";
import type { PostgrestError } from "@supabase/supabase-js";

// Que faire quand la lecture d'un devis échoue ? Un identifiant qui n'est pas
// un uuid (code 22P02) est un lien faux : on répond « introuvable ». Toute
// autre erreur est une panne de notre côté : on la journalise et on laisse la
// page d'erreur (error.tsx) s'afficher, avec son bouton « Réessayer ».
export function gererErreurChargementDevis(error: PostgrestError): never {
  if (error.code === "22P02") {
    notFound();
  }
  console.error("Erreur chargement page devis:", error);
  throw new Error("Chargement du devis impossible.");
}
