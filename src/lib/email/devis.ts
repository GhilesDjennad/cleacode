import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { BUCKET_PHOTOS_DEVIS } from "@/lib/devis/recapitulatif";
import { dateLimitePaiement } from "@/lib/devis/suivi";
import { echapperHtml } from "@/lib/email/echapperHtml";
import {
  blocBoutique,
  bouton,
  dateEnLettres,
  envoyerEmail,
  STYLES,
} from "@/lib/email/gabarit";
import { numeroCourt } from "@/lib/numeroCourt";
import { createAdminClient } from "@/lib/supabase/admin";

// Une rangée de la table demandes_devis, telle que la base la renvoie
export type DemandeEmail = {
  id: string;
  created_at: string;
  devis_envoye_at: string | null;
  prenom: string;
  email: string;
  photo_face_path: string | null;
  montant_devis: number;
};

// Les photos sont privées : le lien de l'e-mail cesse de marcher après 30 jours
const DUREE_LIEN_PHOTO_SECONDES = 30 * 24 * 60 * 60;

// La photo envoyée par le client : il reconnaît sa demande au premier coup
// d'œil. Sans elle, l'e-mail part quand même.
async function photo(demande: DemandeEmail) {
  if (!demande.photo_face_path) return "";
  const { data, error } = await createAdminClient()
    .storage.from(BUCKET_PHOTOS_DEVIS)
    .createSignedUrl(demande.photo_face_path, DUREE_LIEN_PHOTO_SECONDES);
  if (error) {
    console.error("Photo absente de l'e-mail de devis:", error);
    return "";
  }
  return `<img src="${echapperHtml(data.signedUrl)}" alt="Photo de votre clé" width="160" style="display: block; margin: 12px 0 0; max-width: 160px; height: auto; border-radius: 6px;" />`;
}

export async function rappelDemande(demande: DemandeEmail) {
  return `
    <div style="margin: 0 0 24px;">
      <p style="margin: 0; font-size: 15px; ${STYLES.fort}">Demande n° ${numeroCourt(demande.id)}</p>
      <p style="${STYLES.discret}">Reproduction d'une clé, demandée le ${dateEnLettres(demande.created_at)}</p>
      ${await photo(demande)}
    </div>`;
}

export async function envoyerEmailDevis(demande: DemandeEmail, lien: string) {
  const limite = dateLimitePaiement(demande.devis_envoye_at);

  await envoyerEmail({
    destinataire: demande.email,
    objet: `Votre devis Cleacode n° ${numeroCourt(demande.id)}`,
    titre: `Votre devis est prêt, ${demande.prenom}`,
    corps: `
      <p style="${STYLES.paragraphe}">
        Nous avons regardé vos photos : voici notre prix pour reproduire votre
        clé.
      </p>
      ${await rappelDemande(demande)}
      <div style="${STYLES.encadre} text-align: center;">
        <p style="margin: 0; font-size: 28px; ${STYLES.fort}">${formaterPrix(demande.montant_devis)}</p>
        ${limite ? `<p style="${STYLES.discret}">Devis valable jusqu'au ${limite}</p>` : ""}
      </div>
      ${bouton("Accepter et payer", lien)}
      <p style="margin: 0 0 24px; font-size: 13px; line-height: 1.5; color: #4d5660; text-align: center;">
        Paiement sécurisé par Stripe. Sur la même page, vous pouvez aussi
        refuser le devis.
      </p>
      <p style="${STYLES.paragraphe}">
        <strong style="${STYLES.fort}">Et ensuite ?</strong> Dès votre paiement,
        nous fabriquons la clé. Un e-mail vous prévient quand elle est prête à
        retirer en boutique.
      </p>
      <p style="${STYLES.paragraphe}">
        Une question ? Appelez-nous au
        <a href="tel:${CONTACT_BOUTIQUE.telephone}" style="${STYLES.lien}">${CONTACT_BOUTIQUE.telephoneAffiche}</a>.
      </p>`,
  });
}

export async function envoyerEmailClePrete(demande: DemandeEmail) {
  await envoyerEmail({
    destinataire: demande.email,
    objet: `Votre clé est prête, demande n° ${numeroCourt(demande.id)}`,
    titre: `Votre clé est prête, ${demande.prenom} !`,
    corps: `
      <p style="${STYLES.paragraphe}">
        Vous pouvez venir la retirer en boutique. Donnez votre nom ou le numéro
        de demande <strong style="${STYLES.fort}">${numeroCourt(demande.id)}</strong> en arrivant.
      </p>
      ${blocBoutique("Retirer votre clé")}
      ${await rappelDemande(demande)}
      <p style="${STYLES.paragraphe}">
        Montant payé : <strong style="${STYLES.fort}">${formaterPrix(demande.montant_devis)}</strong>.
        Votre facture vous sera remise sur place.
      </p>`,
  });
}
