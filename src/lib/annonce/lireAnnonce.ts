import { cache } from "react";
import { COLONNES_ANNONCE, versAnnonce } from "@/lib/annonce/regles";
import type { Fermeture } from "@/lib/horaires";
import { createClient } from "@/lib/supabase/server";
import type { AnnonceSite } from "@/lib/types/annonce";

// L'annonce du site, ou null si elle n'a pas pu être lue. cache() : une seule
// lecture par page, pour le bandeau et pour l'état de la boutique.
export const lireAnnonce = cache(async (): Promise<AnnonceSite | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("annonce_site")
    .select(COLONNES_ANNONCE)
    .eq("id", 1)
    .maybeSingle();

  // Jamais d'erreur lancée ici, sinon toutes les pages publiques tomberaient :
  // on journalise, pour que la panne reste visible.
  if (error) console.error("Erreur chargement annonce:", error);
  return data ? versAnnonce(data) : null;
});

// La fermeture à appliquer aux horaires : celle d'une annonce publiée
export async function lireFermeture(): Promise<Fermeture | null> {
  const annonce = await lireAnnonce();
  if (!annonce?.actif || !annonce.fermeDu || !annonce.fermeAu) return null;
  return { du: annonce.fermeDu, au: annonce.fermeAu };
}
