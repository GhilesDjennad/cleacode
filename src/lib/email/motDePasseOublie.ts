import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { echapperHtml } from "@/lib/email/echapperHtml";
import { bouton, envoyerEmail, STYLES } from "@/lib/email/gabarit";

type MotDePasseOublie = {
  email: string;
  numeroClient: string;
  lien: string;
};

export async function envoyerEmailMotDePasseOublie({
  email,
  numeroClient,
  lien,
}: MotDePasseOublie) {
  // En développement, Resend refuse les adresses autres que celle du compte
  // tant qu'aucun domaine n'est vérifié : le lien s'affiche dans le terminal.
  if (process.env.NODE_ENV === "development") {
    console.log(`[dev] Mot de passe oublié de ${email} : ${lien}`);
  }

  await envoyerEmail({
    destinataire: email,
    objet: "Votre nouveau mot de passe Cleacode",
    titre: "Choisissez un nouveau mot de passe",
    corps: `
      <p style="${STYLES.paragraphe}">
        Vous avez demandé à changer le mot de passe de votre espace pro
        Cleacode.
      </p>
      ${bouton("Choisir mon mot de passe", lien)}
      <div style="${STYLES.encadre} text-align: center;">
        <p style="${STYLES.discret}">Votre numéro client, à saisir à chaque connexion</p>
        <p style="margin: 4px 0 0; font-size: 24px; ${STYLES.fort}">${echapperHtml(numeroClient)}</p>
      </div>
      <p style="${STYLES.paragraphe}">
        Ce lien est valable 24 heures et ne sert qu'une fois. Si vous n'avez
        rien demandé, ignorez cet e-mail : votre mot de passe ne change pas. Un
        souci ? Appelez la boutique au ${CONTACT_BOUTIQUE.telephoneAffiche}.
      </p>`,
  });
}
