"use server";

import { revalidatePath } from "next/cache";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import {
  BUCKET_PHOTOS,
  analyserSaisie,
  fichierDuBucket,
  lireSaisie,
  photoValide,
  type ErreursSaisie,
  type SaisieCleFord,
} from "@/lib/admin/reglesCatalogueFord";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ResultatCleFord =
  | { ok: true; reference: string }
  | { ok: false; erreur: string; erreurs?: ErreursSaisie };

export type ResultatSuppression = { ok: true } | { ok: false; erreur: string };

const SESSION_EXPIREE =
  "Votre session a expiré. Reconnectez-vous, puis réessayez.";
const SAISIE_ILLISIBLE =
  "La saisie n'a pas pu être lue. Rechargez la page, puis réessayez.";
const PHOTO_ILLISIBLE =
  "La photo n'a pas pu être lue. Choisissez-la à nouveau, puis enregistrez.";
const PHOTO_REFUSEE =
  "La photo n'a pas pu être enregistrée. Réessayez dans un instant.";
const A_CORRIGER = "Corrigez les champs signalés, puis enregistrez.";
const DISPARUE =
  "Cette clé n'est plus dans le catalogue\u00a0: elle a sans doute été supprimée.";
const REFERENCE_PRISE: ErreursSaisie = {
  reference: "Une autre clé porte déjà cette référence.",
};

// Ajoute une clé au catalogue, avec sa photo s'il y en a une. Tout ce qui
// vient du navigateur est revérifié ici : le compte, puis chaque champ.
export async function ajouterCleFord(
  saisie: SaisieCleFord,
  photo: Blob | null,
): Promise<ResultatCleFord> {
  if (!(await verifierAdmin())) return { ok: false, erreur: SESSION_EXPIREE };
  const lue = lireSaisie(saisie);
  if (!lue) return { ok: false, erreur: SAISIE_ILLISIBLE };
  if (photo !== null && !photoValide(photo))
    return { ok: false, erreur: PHOTO_ILLISIBLE };
  const analyse = analyserSaisie(lue);
  if (!analyse.ok)
    return { ok: false, erreur: A_CORRIGER, erreurs: analyse.erreurs };

  const envoi = photo
    ? await envoyerPhoto(photo, analyse.champs.reference_cleacode)
    : null;
  if (envoi && !envoi.ok) return { ok: false, erreur: PHOTO_REFUSEE };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_ford")
    .insert({ ...analyse.champs, image: envoi?.adresse ?? null })
    .select("reference_cleacode")
    .single();

  if (error || !data) {
    // Rien n'est enregistré : la photo envoyée ne sert plus à rien
    if (envoi) await retirerPhoto(envoi.fichier);
    // 23505 : la référence existe déjà (ajoutée entre-temps, peut-être d'un autre poste)
    if (error?.code === "23505")
      return { ok: false, erreur: A_CORRIGER, erreurs: REFERENCE_PRISE };
    console.error("ajouterCleFord :", error?.message);
    return {
      ok: false,
      erreur: "La clé n'a pas pu être ajoutée. Réessayez dans un instant.",
    };
  }

  revaliderCatalogue();
  return { ok: true, reference: data.reference_cleacode };
}

// Enregistre les modifications d'une clé, et sa nouvelle photo s'il y en a
// une. Remplacée ou retirée, l'ancienne photo quitte le bucket.
export async function modifierCleFord(
  id: string,
  saisie: SaisieCleFord,
  photo: Blob | null,
  sansPhoto: boolean,
): Promise<ResultatCleFord> {
  if (!(await verifierAdmin())) return { ok: false, erreur: SESSION_EXPIREE };
  const lue = lireSaisie(saisie);
  if (!idValide(id) || !lue) return { ok: false, erreur: SAISIE_ILLISIBLE };
  if (photo !== null && !photoValide(photo))
    return { ok: false, erreur: PHOTO_ILLISIBLE };

  const supabase = await createClient();
  const { data: actuelle, error: erreurLecture } = await supabase
    .from("cles_ford")
    .select("reference_cleacode, image")
    .eq("id", id)
    .maybeSingle();
  if (erreurLecture) {
    console.error("modifierCleFord :", erreurLecture.message);
    return {
      ok: false,
      erreur:
        "Les modifications n'ont pas pu être enregistrées. Réessayez dans un instant.",
    };
  }
  if (!actuelle) {
    revaliderCatalogue();
    return { ok: false, erreur: DISPARUE };
  }

  const analyse = analyserSaisie(lue, {
    referenceActuelle: actuelle.reference_cleacode,
  });
  if (!analyse.ok)
    return { ok: false, erreur: A_CORRIGER, erreurs: analyse.erreurs };

  const envoi = photo
    ? await envoyerPhoto(photo, analyse.champs.reference_cleacode)
    : null;
  if (envoi && !envoi.ok) return { ok: false, erreur: PHOTO_REFUSEE };

  // Ni nouvelle photo, ni photo retirée : la colonne n'est pas touchée
  const changePhoto = envoi !== null || sansPhoto === true;

  // .select() : si aucune ligne n'est modifiée, la clé n'existe plus (ou les
  // droits sont refusés) ; ce n'est pas une réussite
  const { data, error } = await supabase
    .from("cles_ford")
    .update(
      changePhoto
        ? { ...analyse.champs, image: envoi?.adresse ?? null }
        : analyse.champs,
    )
    .eq("id", id)
    .select("reference_cleacode")
    .maybeSingle();

  if (error || !data) {
    if (envoi) await retirerPhoto(envoi.fichier);
    if (error?.code === "23505")
      return { ok: false, erreur: A_CORRIGER, erreurs: REFERENCE_PRISE };
    if (error) {
      console.error("modifierCleFord :", error.message);
      return {
        ok: false,
        erreur:
          "Les modifications n'ont pas pu être enregistrées. Réessayez dans un instant.",
      };
    }
    revaliderCatalogue();
    return { ok: false, erreur: DISPARUE };
  }

  // L'ancienne photo ne sert plus : son fichier quitte le bucket
  if (changePhoto) await retirerPhoto(fichierDuBucket(actuelle.image));
  revaliderCatalogue();
  return { ok: true, reference: data.reference_cleacode };
}

// Retire une clé du catalogue, et sa photo du bucket. Les commandes déjà
// passées gardent leurs propres informations : elles ne changent pas.
export async function supprimerCleFord(
  id: string,
): Promise<ResultatSuppression> {
  if (!(await verifierAdmin())) return { ok: false, erreur: SESSION_EXPIREE };
  if (!idValide(id)) return { ok: false, erreur: SAISIE_ILLISIBLE };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_ford")
    .delete()
    .eq("id", id)
    .select("image");

  if (error) {
    console.error("supprimerCleFord :", error.message);
    return {
      ok: false,
      erreur: "La clé n'a pas pu être supprimée. Réessayez dans un instant.",
    };
  }
  revaliderCatalogue();
  const [supprimee] = data ?? [];
  if (!supprimee)
    return {
      ok: false,
      erreur: "Cette clé n'est déjà plus dans le catalogue.",
    };
  await retirerPhoto(fichierDuBucket(supprimee.image));
  return { ok: true };
}

function idValide(id: unknown): id is string {
  return typeof id === "string" && id.length > 0 && id.length <= 100;
}

type Envoi = { ok: true; fichier: string; adresse: string } | { ok: false };

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// « FO-HU101 » devient « fo-hu101-1732634000000.jpg »
function nomDeFichier(reference: string, type: string) {
  const lisible = reference.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `${lisible.replace(/^-+|-+$/g, "") || "cle"}-${Date.now()}.${EXTENSIONS[type] ?? "jpg"}`;
}

// La photo part dans le bucket public des clés FORD, sous un nom neuf : une
// photo remplacée ne reste pas en cache sous la même adresse. Le stockage
// passe par la clé de service, une fois le compte admin vérifié.
async function envoyerPhoto(photo: Blob, reference: string): Promise<Envoi> {
  const fichier = nomDeFichier(reference, photo.type);
  const stockage = createAdminClient().storage.from(BUCKET_PHOTOS);
  const { error } = await stockage.upload(fichier, photo, {
    contentType: photo.type,
    upsert: false,
  });
  if (error) {
    console.error("envoyerPhoto :", error.message);
    return { ok: false };
  }
  return {
    ok: true,
    fichier,
    adresse: stockage.getPublicUrl(fichier).data.publicUrl,
  };
}

// Sans conséquence pour la clé si elle échoue : seul un fichier reste en trop
async function retirerPhoto(fichier: string | null) {
  if (!fichier) return;
  const { error } = await createAdminClient()
    .storage.from(BUCKET_PHOTOS)
    .remove([fichier]);
  if (error) console.error("retirerPhoto :", error.message);
}

// L'administration et le catalogue FORD des clients pro (liste et fiches)
function revaliderCatalogue() {
  revalidatePath("/admin/catalogue-ford");
  revalidatePath("/catalogue-ford", "layout");
}
