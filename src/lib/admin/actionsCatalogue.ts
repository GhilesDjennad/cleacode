"use server";

import { revalidatePath } from "next/cache";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import {
  analyserSaisie,
  lireSaisie,
  type ErreursSaisie,
  type SaisieCle,
} from "@/lib/admin/reglesCatalogue";
import { BUCKET_CLES_BREVETEES } from "@/lib/catalogue/images";
import { createAdminClient } from "@/lib/supabase/admin";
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
  const { data: actuelle } = await supabase
    .from("cles_brevetees")
    .select("image")
    .eq("reference", reference)
    .maybeSingle();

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

  // Photo remplacée ou retirée : l'ancienne ne sert plus
  if (actuelle && actuelle.image !== analyse.champs.image)
    await retirerPhoto(actuelle.image);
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
    .select("image");

  if (error) {
    console.error("supprimerCle :", error.message);
    return {
      ok: false,
      erreur: "La clé n'a pas pu être supprimée. Réessayez dans un instant.",
    };
  }
  revaliderCatalogue();
  const [supprimee] = data ?? [];
  if (!supprimee) {
    return {
      ok: false,
      erreur: "Cette clé n'est déjà plus dans le catalogue.",
    };
  }
  await retirerPhoto(supprimee.image);
  return { ok: true };
}

// Retire du bucket une photo qui ne sert plus, sauf si une autre clé
// l'affiche. Sans conséquence si elle échoue : seul un fichier reste en trop.
async function retirerPhoto(image: string | null) {
  // Un chemin du site ou une adresse complète n'est pas dans le bucket
  if (!image || image.includes("/")) return;
  const supabaseAdmin = createAdminClient();
  const { data, error } = await supabaseAdmin
    .from("cles_brevetees")
    .select("reference")
    .eq("image", image)
    .limit(1);
  if (error || data.length > 0) return;
  const { error: erreurFichier } = await supabaseAdmin.storage
    .from(BUCKET_CLES_BREVETEES)
    .remove([image]);
  if (erreurFichier) console.error("retirerPhoto :", erreurFichier.message);
}

// L'administration et les pages publiques du catalogue (liste et fiches)
function revaliderCatalogue() {
  revalidatePath("/admin/catalogue");
  revalidatePath("/cles-brevetees/catalogue", "layout");
}
