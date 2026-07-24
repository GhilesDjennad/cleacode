import { resend } from "@/lib/resend";

type LigneCommande = {
  reference: string;
  marquePrincipale: string;
  modele: string;
  prix: number;
  quantite: number;
};

type Commande = {
  nom: string;
  prenom: string;
  email: string;
  lignes: LigneCommande[];
  total: number;
  facturePdf: Buffer;
};

export async function envoyerEmailConfirmation(commande: Commande) {
  const lignesHtml = commande.lignes
    .map(
      (ligne) =>
        `<tr>
          <td style="padding: 8px 0;">${ligne.marquePrincipale} ${ligne.modele}</td>
          <td style="padding: 8px 0; text-align: center;">${ligne.quantite}</td>
          <td style="padding: 8px 0; text-align: right;">${(ligne.prix * ligne.quantite).toFixed(2)} €</td>
        </tr>`,
    )
    .join("");

  const { error } = await resend.emails.send({
    from: "Cleacode <onboarding@resend.dev>",
    to: commande.email,
    subject: "Confirmation de votre commande Cleacode",
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
        <h1 style="font-size: 20px;">Merci pour votre commande, ${commande.prenom} !</h1>
        <p>Votre paiement a bien été confirmé. Voici le récapitulatif :</p>
        <table style="width: 100%; border-collapse: collapse;">
          ${lignesHtml}
        </table>
        <p style="font-weight: bold; text-align: right; margin-top: 16px;">
          Total : ${commande.total.toFixed(2)} €
        </p>
        <p>Vous trouverez votre facture en pièce jointe.</p>
        <p>Nous reviendrons vers vous prochainement concernant les délais de fabrication.</p>
      </div>
    `,
    attachments: [
      {
        filename: "facture.pdf",
        content: commande.facturePdf,
      },
    ],
  });

  if (error) {
    console.error("Erreur envoi email confirmation:", error);
  }
}
