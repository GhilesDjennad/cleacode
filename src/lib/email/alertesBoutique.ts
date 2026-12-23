import type Stripe from "stripe";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { recapitulatif, type CommandeEmail } from "@/lib/email/commande";
import { rappelDemande, type DemandeEmail } from "@/lib/email/devis";
import { echapperHtml } from "@/lib/email/echapperHtml";
import { bouton, envoyerEmail, rangee, STYLES } from "@/lib/email/gabarit";
import { numeroCourt } from "@/lib/numeroCourt";

// Les e-mails que reçoit la boutique dès qu'un client attend quelque chose
// d'elle. Chacun ouvre la bonne page de l'admin, et « Répondre » écrit au
// client.

type Client = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
};

type Alerte = {
  objet: string;
  titre: string;
  corps: string;
  repondreA?: string;
};

// Ne lance jamais d'erreur : une alerte ratée ne doit pas faire échouer la
// commande du client. L'admin affiche la commande de toute façon.
async function prevenirBoutique(alerte: Alerte) {
  const destinataire = process.env.EMAIL_ALERTES;
  if (!destinataire) {
    console.error(`EMAIL_ALERTES manquante : « ${alerte.objet} » non envoyé.`);
    return;
  }
  try {
    await envoyerEmail({ destinataire, ...alerte });
  } catch (erreur) {
    console.error(`Alerte « ${alerte.objet} » non envoyée:`, erreur);
  }
}

function lienAdmin(chemin: string) {
  return `${process.env.SITE_URL ?? "http://localhost:3000"}/admin/${chemin}`;
}

function coordonnees({ prenom, nom, email, telephone }: Client) {
  return `
    <div style="${STYLES.encadre}">
      <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #4d5660;">
        <span style="${STYLES.fort}">${echapperHtml(prenom)} ${echapperHtml(nom)}</span><br />
        <a href="tel:${echapperHtml(telephone.replace(/[^+\d]/g, ""))}" style="${STYLES.lien}">${echapperHtml(telephone)}</a><br />
        <a href="mailto:${echapperHtml(email)}" style="${STYLES.lien}">${echapperHtml(email)}</a>
      </p>
    </div>`;
}

export async function alerterCommandePayee(commande: CommandeEmail & Client) {
  await prevenirBoutique({
    objet: `Nouvelle commande n° ${numeroCourt(commande.id)} : ${formaterPrix(commande.total)}`,
    titre: "Une commande est à préparer",
    repondreA: commande.email,
    corps: `
      ${coordonnees(commande)}
      ${recapitulatif(commande)}
      ${bouton("Ouvrir la commande", lienAdmin(`commandes?commande=${commande.id}`))}`,
  });
}

export async function alerterDemandeDevis(demande: DemandeEmail & Client) {
  await prevenirBoutique({
    objet: `Nouvelle demande de devis n° ${numeroCourt(demande.id)}`,
    titre: "Un client attend un devis",
    repondreA: demande.email,
    corps: `
      ${coordonnees(demande)}
      ${await rappelDemande(demande)}
      ${bouton("Ouvrir la demande", lienAdmin(`demandes-devis?demande=${demande.id}`))}`,
  });
}

export async function alerterDevisPaye(demande: DemandeEmail & Client) {
  await prevenirBoutique({
    objet: `Devis payé, demande n° ${numeroCourt(demande.id)} : ${formaterPrix(demande.montant_devis)}`,
    titre: "Une clé est à fabriquer",
    repondreA: demande.email,
    corps: `
      <p style="${STYLES.paragraphe}">
        Le client vient de payer son devis de
        <strong style="${STYLES.fort}">${formaterPrix(demande.montant_devis)}</strong>.
      </p>
      ${coordonnees(demande)}
      ${await rappelDemande(demande)}
      ${bouton("Ouvrir la demande", lienAdmin(`demandes-devis?demande=${demande.id}`))}`,
  });
}

type CommandeFord = {
  id: string;
  client: { numeroClient: string; nomSociete?: string };
  lignes: { referenceCleacode: string; prix: number; quantite: number }[];
  total: number;
};

export async function alerterCommandeFord({
  id,
  client,
  lignes,
  total,
}: CommandeFord) {
  const nom = client.nomSociete || `client ${client.numeroClient}`;
  await prevenirBoutique({
    objet: `Nouvelle commande FORD de ${nom} : ${formaterPrix(total)}`,
    titre: "Une commande FORD est à préparer",
    corps: `
      <p style="${STYLES.paragraphe}">
        <strong style="${STYLES.fort}">${echapperHtml(nom)}</strong>, n° client
        ${echapperHtml(client.numeroClient)}
      </p>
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
      </table>
      ${bouton("Ouvrir la commande", lienAdmin(`commandes-ford?commande=${id}`))}`,
  });
}

// De l'argent est arrivé sans que le site sache le ranger : seule la boutique
// peut trancher (livrer ou rembourser)
export async function alerterPaiementAVerifier(
  explication: string,
  session: Stripe.Checkout.Session,
) {
  await prevenirBoutique({
    objet: "À vérifier : un paiement ne correspond pas",
    titre: "Un paiement est à vérifier",
    repondreA: session.customer_details?.email ?? undefined,
    corps: `
      <p style="${STYLES.paragraphe}">${echapperHtml(explication)}</p>
      <p style="${STYLES.paragraphe}">
        Montant reçu :
        <strong style="${STYLES.fort}">${formaterPrix((session.amount_total ?? 0) / 100)}</strong><br />
        Client : ${echapperHtml(session.customer_details?.email ?? "adresse inconnue")}<br />
        Paiement Stripe : ${echapperHtml(String(session.payment_intent))}
      </p>
      <p style="${STYLES.paragraphe}">
        Cherchez ce paiement dans Stripe, puis appelez le client ou
        remboursez-le.
      </p>`,
  });
}
