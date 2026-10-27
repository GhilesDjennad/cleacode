import { resend } from "@/lib/resend";
import { echapperHtml } from "@/lib/email/echapperHtml";
const COULEUR_MARQUE = "#143c62";

const URL_LOGO =
  "https://pbwprspcezxdfursuuit.supabase.co/storage/v1/object/public/assets-public/logo_cleacode.png";

type EnvoyerDevisInput = {
  prenom: string;
  email: string;
  montant: number;
  lienDevis: string;
};

export async function envoyerEmailDevis(input: EnvoyerDevisInput) {
  const { error } = await resend.emails.send({
    from: "Cleacode <onboarding@resend.dev>",
    to: input.email,
    subject: "Votre devis Cleacode est disponible",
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
          Bonjour ${echapperHtml(input.prenom)},
          </h1>
                    <p style="font-size: 14px; color: #4d5660; margin: 0 0 24px;">
            Nous avons examiné votre demande et voici notre devis pour la
            reproduction de votre clé :
          </p>

                    <div style="margin-bottom: 24px; padding: 20px; background-color: #edf1f5; border-radius: 6px; text-align: center;">
            <p style="margin: 0; font-size: 28px; font-weight: bold; color: ${COULEUR_MARQUE};">
              ${input.montant.toFixed(2)} €
            </p>
          </div>

                    <p style="font-size: 14px; color: #4d5660; margin: 0 0 24px;">
            Si ce devis vous convient, vous pouvez procéder au paiement en
            ligne en cliquant sur le bouton ci-dessous.
          </p>

          <div style="text-align: center; margin-bottom: 24px;">
            <a href="${echapperHtml(input.lienDevis)}" style="display: inline-block; padding: 12px 32px; background-color: ${COULEUR_MARQUE}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">Voir mon devis</a>
          </div>

                    <p style="font-size: 13px; color: #4d5660;">
            Ce lien reste valable, vous pouvez y revenir à tout moment.
          </p>
        </div>

                <div style="padding: 20px 32px; background-color: #edf1f5; text-align: center; font-size: 12px; color: #4d5660;">
          <p style="margin: 0 0 4px;">Cleacode - 98 Bv. Richard Lenoir, 75011 Paris</p>
          <p style="margin: 0;">01 47 00 30 18 · contact@cleacode.com</p>
        </div>
      </div>
    `,
  });

  if (error) {
    console.error("Erreur envoi email devis:", error);
  }
}
