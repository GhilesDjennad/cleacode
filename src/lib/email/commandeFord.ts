import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { echapperHtml } from "@/lib/email/echapperHtml";
import {
  dateEnLettres,
  envoyerEmail,
  rangee,
  STYLES,
  UNE_QUESTION,
} from "@/lib/email/gabarit";

export type LigneFord = {
  referenceCleacode: string;
  prix: number;
  quantite: number;
};

export function tableauFord(lignes: LigneFord[], total: number) {
  return `
    <table role="presentation" style="width: 100%; margin: 0 0 24px; border-collapse: collapse;">
      ${lignes
        .map((ligne) =>
          rangee(
            `<span style="${STYLES.fort}">${echapperHtml(ligne.referenceCleacode)}</span><br />
            ${ligne.quantite} × ${formaterPrix(ligne.prix)}`,
            formaterPrix(ligne.prix * ligne.quantite),
          ),
        )
        .join("")}
      ${rangee("Total, à facturer en fin de mois", formaterPrix(total))}
    </table>`;
}

type CommandeFord = {
  email: string;
  date: string;
  lignes: LigneFord[];
  total: number;
};

export async function envoyerEmailCommandeFord({
  email,
  date,
  lignes,
  total,
}: CommandeFord) {
  await envoyerEmail({
    destinataire: email,
    objet: `Votre commande FORD du ${dateEnLettres(date)}`,
    titre: "Votre commande FORD est bien reçue",
    corps: `
      <p style="${STYLES.paragraphe}">
        Vous n'avez rien à payer maintenant : elle s'ajoute à votre facture de
        fin de mois.
      </p>
      ${tableauFord(lignes, total)}
      ${UNE_QUESTION}`,
  });
}
