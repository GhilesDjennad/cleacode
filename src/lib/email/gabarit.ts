import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { echapperHtml } from "@/lib/email/echapperHtml";
import { LIBELLE_HORAIRES } from "@/lib/horaires";
import { resend } from "@/lib/resend";

// Adresse de test de Resend, à remplacer par une adresse du domaine
const EXPEDITEUR = "Cleacode <onboarding@resend.dev>";
const URL_LOGO =
  "https://pbwprspcezxdfursuuit.supabase.co/storage/v1/object/public/assets-public/logo_cleacode.png";
const URL_ITINERAIRE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `Cleacode, ${CONTACT_BOUTIQUE.adresse}`,
)}`;

const BLEU = "#143c62";
const FOND = "#edf1f5";

// Les messageries ignorent les feuilles de style : tout passe par style=""
export const STYLES = {
  paragraphe:
    "margin: 0 0 16px; font-size: 15px; line-height: 1.5; color: #4d5660;",
  discret: "margin: 0; font-size: 13px; line-height: 1.5; color: #4d5660;",
  encadre: `margin: 0 0 24px; padding: 16px 20px; background-color: ${FOND}; border-radius: 6px;`,
  fort: "font-weight: bold; color: #040e1a;",
  lien: `color: ${BLEU}; font-weight: bold;`,
};

const FORMAT_DATE = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  dateStyle: "long",
});

// « 23 décembre 2026 », à l'heure de Paris même sur un serveur en UTC
export function dateEnLettres(date: string) {
  return FORMAT_DATE.format(new Date(date));
}

// Où venir, quand, et comment appeler
export function blocBoutique(titre: string) {
  return `
    <div style="${STYLES.encadre}">
      <p style="margin: 0 0 8px; font-size: 15px; ${STYLES.fort}">${echapperHtml(titre)}</p>
      <p style="margin: 0 0 4px; font-size: 14px; line-height: 1.5; color: #4d5660;">
        Cleacode, ${CONTACT_BOUTIQUE.adresse}<br />
        ${LIBELLE_HORAIRES}<br />
        <a href="tel:${CONTACT_BOUTIQUE.telephone}" style="${STYLES.lien}">${CONTACT_BOUTIQUE.telephoneAffiche}</a>
        &nbsp;·&nbsp;
        <a href="${URL_ITINERAIRE}" style="${STYLES.lien}">Itinéraire</a>
      </p>
    </div>`;
}

export const UNE_QUESTION = `
  <p style="${STYLES.paragraphe}">
    Une question ? Appelez-nous au
    <a href="tel:${CONTACT_BOUTIQUE.telephone}" style="${STYLES.lien}">${CONTACT_BOUTIQUE.telephoneAffiche}</a>.
  </p>`;

export function bouton(libelle: string, lien: string) {
  return `
    <p style="margin: 0 0 16px; text-align: center;">
      <a href="${echapperHtml(lien)}" style="display: inline-block; padding: 14px 32px; background-color: ${BLEU}; border-radius: 6px; font-size: 15px; font-weight: bold; color: #ffffff; text-decoration: none;">${echapperHtml(libelle)}</a>
    </p>`;
}

// Une ligne de tableau, dans un <table> : ce qui est acheté, et son montant
export function rangee(gauche: string, droite: string) {
  return `
    <tr>
      <td style="padding: 12px 12px 12px 0; border-bottom: 1px solid #d5dce3; font-size: 15px; line-height: 1.5; color: #4d5660;">${gauche}</td>
      <td style="padding: 12px 0; border-bottom: 1px solid #d5dce3; font-size: 15px; line-height: 1.5; ${STYLES.fort} text-align: right; vertical-align: top; white-space: nowrap;">${droite}</td>
    </tr>`;
}

type Email = {
  destinataire: string;
  // À qui répond le bouton « Répondre » de la messagerie
  repondreA?: string;
  objet: string;
  titre: string;
  // Du HTML : tout texte venu d'un client y passe d'abord par echapperHtml
  corps: string;
};

// Envoie un e-mail dans le cadre commun : logo, titre, pied de page.
// Resend ne lance pas d'erreur quand un envoi échoue, il la renvoie : on la
// lance ici, pour que l'admin ne lise jamais « envoyé » à tort.
export async function envoyerEmail({
  destinataire,
  repondreA,
  objet,
  titre,
  corps,
}: Email) {
  const { error } = await resend.emails.send({
    from: EXPEDITEUR,
    to: destinataire,
    replyTo: repondreA,
    subject: objet,
    html: `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>${echapperHtml(objet)}</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #ffffff;">
    <div style="max-width: 560px; margin: 0 auto; font-family: Arial, Helvetica, sans-serif;">
      <div style="padding: 24px; border-bottom: 4px solid ${BLEU}; text-align: center;">
        <img src="${URL_LOGO}" alt="Cleacode" width="220" style="display: block; margin: 0 auto; max-width: 220px; height: auto;" />
      </div>
      <div style="padding: 32px 24px 8px;">
        <h1 style="margin: 0 0 16px; font-size: 22px; line-height: 1.3; color: #040e1a;">${echapperHtml(titre)}</h1>
        ${corps}
      </div>
      <div style="padding: 20px 24px; background-color: ${FOND}; text-align: center;">
        <p style="${STYLES.discret}">
          Cleacode, ${CONTACT_BOUTIQUE.adresse}<br />
          ${CONTACT_BOUTIQUE.telephoneAffiche} · ${CONTACT_BOUTIQUE.email}
        </p>
      </div>
    </div>
  </body>
</html>`,
  });

  if (error) throw new Error(`Resend (${error.name}) : ${error.message}`);
}
