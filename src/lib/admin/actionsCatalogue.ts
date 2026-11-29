"use server";

import { revalidatePath } from "next/cache";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import {
  analyserSaisie,
  lireSaisie,
  type ErreursSaisie,
  type SaisieCle,
} from "@/lib/admin/reglesCatalogue";
import { createClient } from "@/lib/supabase/server";

export type ResultatCle =
  | { ok: true; reference: string }
  | { ok: false; erreur: string; erreurs?: ErreursSaisie };

const SESSION_EXPIREE =
  "Votre session a expiré. Reconnectez-vous, puis réessayez.";
const SAISIE_ILLISIBLE =
  "La saisie n'a pas pu être lue. Rechargez la page, puis réessayez.";
const A_CORRIGER = "Corrigez les champs signalés, puis enregistrez.";

// Ajoute une clé au catalogue. Tout ce qui vient du navigateur est revérifié
// ici : le compte, puis chaque champ.
export async function ajouterCle(saisie: SaisieCle): Promise<ResultatCle> {
  if (!(await verifierAdmin())) return { ok: false, erreur: SESSION_EXPIREE };
  const lue = lireSaisie(saisie);
  if (!lue) return { ok: false, erreur: SAISIE_ILLISIBLE };
  const analyse = analyserSaisie(lue, { nouvelle: true });
  if (!analyse.ok)
    return { ok: false, erreur: A_CORRIGER, erreurs: analyse.erreurs };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_brevetees")
    .insert({ reference: analyse.reference, ...analyse.champs })
    .select("reference")
    .single();

  // 23505 : la référence existe déjà (ajoutée entre-temps, peut-être d'un autre poste)
  if (error?.code === "23505") {
    return {
      ok: false,
      erreur: A_CORRIGER,
      erreurs: { reference: "Une clé porte déjà cette référence." },
    };
  }
  if (error || !data) {
    console.error("ajouterCle :", error?.message);
    return {
      ok: false,
      erreur: "La clé n'a pas pu être ajoutée. Réessayez dans un instant.",
    };
  }

  revaliderCatalogue();
  return { ok: true, reference: data.reference };
}

// Enregistre les modifications d'une clé existante. La référence ne change
// pas : les commandes passées et l'adresse de la fiche s'en servent.
export async function modifierCle(
  reference: string,
  saisie: SaisieCle,
): Promise<ResultatCle> {
  if (!(await verifierAdmin())) return { ok: false, erreur: SESSION_EXPIREE };
  const lue = lireSaisie(saisie);
  if (typeof reference !== "string" || reference === "" || !lue)
    return { ok: false, erreur: SAISIE_ILLISIBLE };
  const analyse = analyserSaisie({ ...lue, reference }, { nouvelle: false });
  if (!analyse.ok)
    return { ok: false, erreur: A_CORRIGER, erreurs: analyse.erreurs };

  const supabase = await createClient();
  // .select() : si aucune ligne n'est modifiée, la clé n'existe plus (ou les
  // droits sont refusés) ; ce n'est pas une réussite
  const { data, error } = await supabase
    .from("cles_brevetees")
    .update(analyse.champs)
    .eq("reference", reference)
    .select("reference")
    .maybeSingle();

  if (error) {
    console.error("modifierCle :", error.message);
    return {
      ok: false,
      erreur:
        "Les modifications n'ont pas pu être enregistrées. Réessayez dans un instant.",
    };
  }
  if (!data) {
    revaliderCatalogue();
    return {
      ok: false,
      erreur:
        "Cette clé n'existe plus dans le catalogue\u00a0: elle a sans doute été supprimée.",
    };
  }

  revaliderCatalogue();
  return { ok: true, reference };
}

export type ResultatSuppression = { ok: true } | { ok: false; erreur: string };

// Retire une clé du catalogue. Les commandes déjà passées gardent leurs
// propres informations : elles ne changent pas.
export async function supprimerCle(
  reference: string,
): Promise<ResultatSuppression> {
  if (!(await verifierAdmin())) return { ok: false, erreur: SESSION_EXPIREE };
  if (typeof reference !== "string" || reference === "")
    return { ok: false, erreur: SAISIE_ILLISIBLE };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_brevetees")
    .delete()
    .eq("reference", reference)
    .select("reference");

  if (error) {
    console.error("supprimerCle :", error.message);
    return {
      ok: false,
      erreur: "La clé n'a pas pu être supprimée. Réessayez dans un instant.",
    };
  }
  revaliderCatalogue();
  if (!data || data.length === 0) {
    return {
      ok: false,
      erreur: "Cette clé n'est déjà plus dans le catalogue.",
    };
  }
  return { ok: true };
}

// L'administration et les pages publiques du catalogue (liste et fiches)
function revaliderCatalogue() {
  revalidatePath("/admin/catalogue");
  revalidatePath("/cles-brevetees/catalogue", "layout");
}
