import { referenceLigne } from "@/lib/admin/affichageCommandes";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { echapperHtml } from "@/lib/email/echapperHtml";
import {
  blocBoutique,
  dateEnLettres,
  envoyerEmail,
  STYLES,
} from "@/lib/email/gabarit";
import { numeroCourt } from "@/lib/numeroCourt";
import type { LigneCommande } from "@/lib/types/commande";

// Une rangée de la table commandes, telle que la base la renvoie
type CommandeEmail = {
  id: string;
  created_at: string;
  prenom: string;
  email: string;
  lignes: LigneCommande[];
  total: number;
};

function rangee(gauche: string, droite: string) {
  return `
    <tr>
      <td style="padding: 12px 12px 12px 0; border-bottom: 1px solid #d5dce3; font-size: 15px; line-height: 1.5; color: #4d5660;">${gauche}</td>
      <td style="padding: 12px 0; border-bottom: 1px solid #d5dce3; font-size: 15px; line-height: 1.5; ${STYLES.fort} text-align: right; vertical-align: top; white-space: nowrap;">${droite}</td>
    </tr>`;
}

// Le numéro de clé n'y figure pas : pour certaines clés, il suffit à en faire
// refaire une, et un e-mail se transfère.
function recapitulatif(commande: CommandeEmail) {
  const lignes = commande.lignes.map((ligne) => {
    const cle = rangee(
      `<span style="${STYLES.fort}">${echapperHtml(ligne.libelle)}</span><br />
      Réf. ${echapperHtml(referenceLigne(ligne))}<br />
      ${ligne.quantite} × ${formaterPrix(ligne.prix)}`,
      formaterPrix(ligne.prix * ligne.quantite),
    );
    const supplement = ligne.supplement
      ? rangee(
          "Supplément sans carte de propriété",
          formaterPrix(ligne.supplement),
        )
      : "";
    return cle + supplement;
  });

  return `
    <p style="margin: 0; font-size: 15px; ${STYLES.fort}">Commande n° ${numeroCourt(commande.id)}</p>
    <p style="${STYLES.discret}">Passée le ${dateEnLettres(commande.created_at)}</p>
    <table role="presentation" style="width: 100%; margin: 8px 0 24px; border-collapse: collapse;">
      ${lignes.join("")}
      ${rangee(`<span style="${STYLES.fort}">Total payé</span>`, `<span style="font-size: 18px;">${formaterPrix(commande.total)}</span>`)}
    </table>`;
}

export async function envoyerEmailConfirmation(commande: CommandeEmail) {
  await envoyerEmail({
    destinataire: commande.email,
    objet: `Confirmation de votre commande Cleacode n° ${numeroCourt(commande.id)}`,
    titre: `Merci pour votre commande, ${commande.prenom} !`,
    corps: `
      <p style="${STYLES.paragraphe}">
        Votre paiement est confirmé. Nous préparons votre commande et vous
        écrivons dès qu'elle est prête : attendez cet e-mail avant de venir.
      </p>
      ${recapitulatif(commande)}
      ${blocBoutique("Où retirer votre commande")}
      <p style="${STYLES.paragraphe}">
        Votre facture vous sera remise en boutique, avec votre commande.
      </p>`,
  });
}

export async function envoyerEmailCommandePrete(commande: CommandeEmail) {
  await envoyerEmail({
    destinataire: commande.email,
    objet: `Votre commande Cleacode n° ${numeroCourt(commande.id)} est prête`,
    titre: `Votre commande est prête, ${commande.prenom} !`,
    corps: `
      <p style="${STYLES.paragraphe}">
        Vous pouvez venir la retirer en boutique. Donnez votre nom ou le numéro
        de commande <strong style="${STYLES.fort}">${numeroCourt(commande.id)}</strong> en arrivant.
      </p>
      ${blocBoutique("Retirer votre commande")}
      ${recapitulatif(commande)}
      <p style="${STYLES.paragraphe}">
        Votre facture vous sera remise sur place.
      </p>`,
  });
}
