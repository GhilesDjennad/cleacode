import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { echapperHtml } from "@/lib/email/echapperHtml";
import { envoyerEmail, STYLES, UNE_QUESTION } from "@/lib/email/gabarit";
import { numeroCourt } from "@/lib/numeroCourt";

type RemboursementEmail = {
  // La rangée de la commande ou de la demande de devis
  achat: { id: string; prenom: string; email: string };
  type: "commande" | "demande";
  montant: number;
  // « TESA T60 (réf. C20X1) × 2 »
  articles?: string[];
};

export async function envoyerEmailRemboursement({
  achat,
  type,
  montant,
  articles = [],
}: RemboursementEmail) {
  const somme = formaterPrix(montant);
  const numero = `${type} n° ${numeroCourt(achat.id)}`;

  await envoyerEmail({
    destinataire: achat.email,
    objet: `Remboursement de ${somme}, ${numero}`,
    titre: `Votre remboursement est en route, ${achat.prenom}`,
    corps: `
      <p style="${STYLES.paragraphe}">
        Nous venons de vous rembourser
        <strong style="${STYLES.fort}">${somme}</strong> sur votre ${numero}.
      </p>
      ${
        articles.length > 0
          ? `<ul style="margin: 0 0 16px; padding: 0 0 0 20px; font-size: 15px; line-height: 1.6; color: #4d5660;">${articles.map((article) => `<li>${echapperHtml(article)}</li>`).join("")}</ul>`
          : ""
      }
      <p style="${STYLES.paragraphe}">
        La somme revient sur le moyen de paiement utilisé pour l'achat, en
        général sous 5 à 10 jours ouvrés selon votre banque. Vous n'avez rien à
        faire.
      </p>
      ${UNE_QUESTION}`,
  });
}
