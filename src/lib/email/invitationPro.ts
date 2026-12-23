import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { echapperHtml } from "@/lib/email/echapperHtml";
import { resend } from "@/lib/resend";

const COULEUR_MARQUE = "#143c62";
const URL_LOGO =
  "https://pbwprspcezxdfursuuit.supabase.co/storage/v1/object/public/assets-public/logo_cleacode.png";

type InvitationPro = {
  email: string;
  numeroClient: string;
  lien: string;
};

/** Renvoie true si l'e-mail est parti. */
export async function envoyerEmailInvitation(
  invitation: InvitationPro,
): Promise<boolean> {
  const lien = echapperHtml(invitation.lien);

  const { error } = await resend.emails.send({
    from: "Cleacode <onboarding@resend.dev>",
    to: invitation.email,
    subject: "Activez votre espace pro Cleacode",
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; background-color: #ffffff;">
        <div style="background-color: #ffffff; border-bottom: 4px solid ${COULEUR_MARQUE}; padding: 24px 32px; text-align: center;">
          <img
            src="${URL_LOGO}"
            alt="Cleacode"
            width="220"
            style="display: block; margin: 0 auto; max-width: 220px; height: auto;"
          />
        </div>

        <div style="padding: 32px;">
          <h1 style="font-size: 20px; color: #040e1a; margin: 0 0 8px;">
            Bonjour,
          </h1>
          <p style="font-size: 14px; line-height: 1.5; color: #4d5660; margin: 0 0 24px;">
            Cleacode vous a ouvert un compte professionnel. Il vous reste à
            choisir votre mot de passe pour accéder à votre espace pro.
          </p>

          <div style="margin-bottom: 24px; padding: 20px; background-color: #edf1f5; border-radius: 6px; text-align: center;">
            <p style="margin: 0 0 4px; font-size: 13px; color: #4d5660;">
              Votre numéro client, à saisir à chaque connexion
            </p>
            <p style="margin: 0; font-size: 24px; font-weight: bold; color: ${COULEUR_MARQUE};">
              ${echapperHtml(invitation.numeroClient)}
            </p>
          </div>

          <div style="text-align: center; margin-bottom: 24px;">
            <a href="${lien}" style="display: inline-block; padding: 12px 32px; background-color: ${COULEUR_MARQUE}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">Créer mon mot de passe</a>
          </div>

          <p style="font-size: 13px; line-height: 1.5; color: #4d5660; margin: 0;">
            Ce lien est valable 24 heures et ne sert qu'une fois. S'il a expiré,
            appelez la boutique au ${CONTACT_BOUTIQUE.telephoneAffiche}. Si vous
            n'attendiez pas cet e-mail, ignorez-le.
          </p>
        </div>

        <div style="padding: 20px 32px; background-color: #edf1f5; text-align: center; font-size: 12px; color: #4d5660;">
          <p style="margin: 0 0 4px;">Cleacode - ${CONTACT_BOUTIQUE.adresse}</p>
          <p style="margin: 0;">${CONTACT_BOUTIQUE.telephoneAffiche} · ${CONTACT_BOUTIQUE.email}</p>
        </div>
      </div>
    `,
  });

  if (error) console.error("Erreur envoi e-mail d'invitation:", error);

  // En développement, Resend refuse les adresses autres que celle du compte
  // tant qu'aucun domaine n'est vérifié : le lien s'affiche dans le terminal.
  if (process.env.NODE_ENV === "development") {
    console.log(`[dev] Invitation de ${invitation.email} : ${invitation.lien}`);
    return true;
  }

  return !error;
}
