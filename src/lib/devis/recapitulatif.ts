import { createAdminClient } from "@/lib/supabase/admin";
import { DELAI_REFUS_AUTOMATIQUE_JOURS } from "@/lib/devis/delais";
import { masquerEmail, masquerTelephone } from "@/lib/devis/masquage";

export const BUCKET_PHOTOS_DEVIS = "demandes-devis-photos";
const DUREE_LIEN_PHOTO_SECONDES = 60 * 60;

// Les colonnes de la demande nécessaires pour construire le récapitulatif
type LigneDemande = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photo_face_path: string | null;
  photo_cote_path: string | null;
  created_at: string;
  devis_envoye_at: string | null;
};

// Tout ce que la page a le droit d'envoyer au navigateur : les coordonnées
// sont déjà masquées et les photos sont des liens temporaires.
export type RecapitulatifDevis = {
  prenom: string;
  nom: string;
  emailMasque: string;
  telephoneMasque: string;
  dateDemande: string;
  dateDevis: string | null;
  validiteJours: number;
  photoFaceUrl: string | null;
  photoCoteUrl: string | null;
};

function formaterDate(dateIso: string): string {
  return new Date(dateIso).toLocaleDateString("fr-FR", {
    timeZone: "Europe/Paris",
  });
}

function lienPour(
  liens: Map<string, string>,
  chemin: string | null,
): string | null {
  if (!chemin) return null;
  return liens.get(chemin) ?? null;
}

// Les chemins viennent de la base, jamais du navigateur. Une photo qui ne
// se charge pas ne doit pas empêcher le client de voir son devis : dans ce
// cas on renvoie null et la page affichera un message à la place de l'image.
async function genererLiensPhotos(
  cheminFace: string | null,
  cheminCote: string | null,
): Promise<{ face: string | null; cote: string | null }> {
  const chemins = [cheminFace, cheminCote].filter(
    (chemin): chemin is string => !!chemin,
  );

  if (chemins.length === 0) {
    return { face: null, cote: null };
  }

  try {
    const supabaseAdmin = createAdminClient();
    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET_PHOTOS_DEVIS)
      .createSignedUrls(chemins, DUREE_LIEN_PHOTO_SECONDES);

    if (error || !data) {
      console.error("Erreur liens photos devis:", error);
      return { face: null, cote: null };
    }

    const liens = new Map<string, string>();
    for (const entree of data) {
      if (entree.path && entree.signedUrl && !entree.error) {
        liens.set(entree.path, entree.signedUrl);
      }
    }

    return {
      face: lienPour(liens, cheminFace),
      cote: lienPour(liens, cheminCote),
    };
  } catch (err) {
    console.error("Erreur liens photos devis:", err);
    return { face: null, cote: null };
  }
}

export async function construireRecapitulatif(
  demande: LigneDemande,
): Promise<RecapitulatifDevis> {
  const photos = await genererLiensPhotos(
    demande.photo_face_path,
    demande.photo_cote_path,
  );

  return {
    prenom: demande.prenom,
    nom: demande.nom,
    emailMasque: masquerEmail(demande.email),
    telephoneMasque: masquerTelephone(demande.telephone),
    dateDemande: formaterDate(demande.created_at),
    dateDevis: demande.devis_envoye_at
      ? formaterDate(demande.devis_envoye_at)
      : null,
    validiteJours: DELAI_REFUS_AUTOMATIQUE_JOURS,
    photoFaceUrl: photos.face,
    photoCoteUrl: photos.cote,
  };
}
