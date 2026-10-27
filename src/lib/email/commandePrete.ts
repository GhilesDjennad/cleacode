import { resend } from "@/lib/resend";
import { echapperHtml } from "@/lib/email/echapperHtml";

type LigneCommande = {
  libelle: string;
  prix: number;
  quantite: number;
  supplement?: number;
};

type Commande = {
  date: string;
  nom: string;
  prenom: string;
  email: string;
  lignes: LigneCommande[];
  total: number;
};

const COULEUR_MARQUE = "#143c62";
const URL_LOGO =
  "https://pbwprspcezxdfursuuit.supabase.co/storage/v1/object/public/assets-public/logo_cleacode.png";

export async function envoyerEmailCommandePrete(commande: Commande) {
  const lignesHtml = commande.lignes
    .map((ligne, index) => {
      const fond = index % 2 === 1 ? "background-color: #edf1f5;" : "";
      const supplement = ligne.supplement ?? 0;

      const rangeeSupplement =
        supplement > 0
          ? `
        <tr style="${fond}">
          <td style="padding: 4px 8px 12px; font-size: 13px; color: #4d5660;">
            Supplément sans carte de propriété
          </td>
          <td style="padding: 4px 8px 12px; font-size: 13px; color: #4d5660; text-align: center;">
            1
          </td>
          <td style="padding: 4px 8px 12px; font-size: 13px; color: #4d5660; text-align: right;">
            ${supplement.toFixed(2)} €
          </td>
          <td style="padding: 4px 8px 12px; font-size: 13px; color: #040e1a; text-align: right; font-weight: 600;">
            ${supplement.toFixed(2)} €
          </td>
        </tr>`
          : "";

      return `
        <tr style="${fond}">
          <td style="padding: 12px 8px; font-size: 14px; color: #040e1a;">
            ${echapperHtml(ligne.libelle)}
          </td>
          <td style="padding: 12px 8px; font-size: 14px; color: #040e1a; text-align: center;">
            ${ligne.quantite}
          </td>
          <td style="padding: 12px 8px; font-size: 14px; color: #4d5660; text-align: right;">
            ${ligne.prix.toFixed(2)} €
          </td>
          <td style="padding: 12px 8px; font-size: 14px; color: #040e1a; text-align: right; font-weight: 600;">
            ${(ligne.prix * ligne.quantite).toFixed(2)} €
          </td>
        </tr>${rangeeSupplement}`;
    })
    .join("");

  const { error } = await resend.emails.send({
    from: "Cleacode <onboarding@resend.dev>",
    to: commande.email,
    subject: "Votre commande Cleacode est prête !",
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; background-color: #ffffff;">

        <!-- En-tête avec logo -->
        <div style="background-color: #ffffff; border-bottom: 4px solid ${COULEUR_MARQUE}; padding: 24px 32px; text-align: center;">
          <img
            src="${URL_LOGO}"
            alt="Cleacode"
            width="260"
            style="display: block; margin: 0 auto; max-width: 260px; height: auto;"
          />
        </div>

        <div style="padding: 32px;">
          <h1 style="font-size: 20px; color: #040e1a; margin: 0 0 8px;">
            Bonne nouvelle, ${echapperHtml(commande.prenom)} !
          </h1>
          <p style="font-size: 14px; color: #4d5660; margin: 0 0 8px;">
            Votre commande passée le <strong>${echapperHtml(commande.date)}</strong> est
            prête. Vous pouvez venir la récupérer en boutique aux horaires
            suivants :
          </p>

          <!-- Horaires -->
          <div style="margin: 16px 0 24px; padding: 16px; background-color: #edf1f5; border-radius: 6px; text-align: center;">
            <p style="margin: 0; font-size: 15px; font-weight: 600; color: #040e1a;">
              Lundi - Vendredi · 8h - 18h
            </p>
          </div>

          <p style="font-size: 13px; color: #4d5660; margin: 0 0 8px;">
            Récapitulatif de votre commande, pour vous permettre de
            l&apos;identifier facilement :
          </p>

          <!-- Tableau des articles -->
          <table style="width: 100%; border-collapse: collapse; border-top: 2px solid ${COULEUR_MARQUE}; border-bottom: 2px solid ${COULEUR_MARQUE};">
            <thead>
              <tr>
                <th style="padding: 10px 8px; font-size: 12px; text-transform: uppercase; color: #4d5660; text-align: left;">
                  Article
                </th>
                <th style="padding: 10px 8px; font-size: 12px; text-transform: uppercase; color: #4d5660; text-align: center;">
                  Qté
                </th>
                <th style="padding: 10px 8px; font-size: 12px; text-transform: uppercase; color: #4d5660; text-align: right;">
                  Prix unit.
                </th>
                <th style="padding: 10px 8px; font-size: 12px; text-transform: uppercase; color: #4d5660; text-align: right;">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              ${lignesHtml}
            </tbody>
          </table>

          <!-- Total général -->
          <table style="width: 100%; margin-top: 12px;">
            <tr>
              <td style="padding: 8px; font-size: 16px; font-weight: bold; color: #040e1a; text-align: right;">
                Total :
                <span style="color: ${COULEUR_MARQUE}; margin-left: 8px;">
                  ${commande.total.toFixed(2)} €
                </span>
              </td>
            </tr>
          </table>

          <div style="margin-top: 24px; padding: 16px; background-color: #edf1f5; border-radius: 6px; font-size: 13px; color: #4d5660; text-align: center;">
            Votre facture vous sera remise sur place, lors de la
            récupération.
          </div>

          <p style="font-size: 14px; color: #4d5660; margin-top: 24px;">
            À très bientôt !
          </p>
        </div>

        <!-- Pied de page -->
        <div style="padding: 20px 32px; background-color: #edf1f5; text-align: center; font-size: 12px; color: #4d5660;">
          <p style="margin: 0 0 4px;">Cleacode - 98 Bv. Richard Lenoir, 75011 Paris</p>
          <p style="margin: 0;">01 47 00 30 18 · contact@cleacode.com</p>
        </div>
      </div>
    `,
  });

  if (error) {
    console.error("Erreur envoi email commande prête:", error);
  }
}
