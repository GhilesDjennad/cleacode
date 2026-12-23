import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { echapperHtml } from "@/lib/email/echapperHtml";
import { bouton, envoyerEmail, STYLES } from "@/lib/email/gabarit";

type InvitationPro = {
  email: string;
  numeroClient: string;
  lien: string;
};

/** Renvoie true si l'e-mail est parti. */
export async function envoyerEmailInvitation(
  invitation: InvitationPro,
): Promise<boolean> {
  let envoye = true;
  try {
    await envoyerEmail({
      destinataire: invitation.email,
      objet: "Activez votre espace pro Cleacode",
      titre: "Votre espace pro vous attend",
      corps: `
        <p style="${STYLES.paragraphe}">
          Cleacode vous a ouvert un compte professionnel. Il vous reste à
          choisir votre mot de passe pour accéder à votre espace pro.
        </p>
        <div style="${STYLES.encadre} text-align: center;">
          <p style="${STYLES.discret}">Votre numéro client, à saisir à chaque connexion</p>
          <p style="margin: 4px 0 0; font-size: 24px; ${STYLES.fort}">${echapperHtml(invitation.numeroClient)}</p>
        </div>
        ${bouton("Créer mon mot de passe", invitation.lien)}
        <p style="${STYLES.paragraphe}">
          Ce lien est valable 24 heures et ne sert qu'une fois. S'il a expiré,
          appelez la boutique au ${CONTACT_BOUTIQUE.telephoneAffiche}. Si vous
          n'attendiez pas cet e-mail, ignorez-le.
        </p>`,
    });
  } catch (erreur) {
    console.error("Erreur envoi e-mail d'invitation:", erreur);
    envoye = false;
  }

  // En développement, Resend refuse les adresses autres que celle du compte
  // tant qu'aucun domaine n'est vérifié : le lien s'affiche dans le terminal.
  if (process.env.NODE_ENV === "development") {
    console.log(`[dev] Invitation de ${invitation.email} : ${invitation.lien}`);
    return true;
  }

  return envoye;
}
