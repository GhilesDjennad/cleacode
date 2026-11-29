import type { Metadata } from "next";
import Link from "next/link";
import { Adresse, Carte, Fiche, Ligne } from "@/components/legal/BlocsLegaux";
import { PageLegale, SectionLegale } from "@/components/legal/PageLegale";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { DELAI_GRACE_JUSTIFICATIFS_HEURES } from "@/lib/conservation";
import { DUREES_CONSERVATION, INFOS_LEGALES } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Comment Cleacode collecte, utilise et protège vos données personnelles.",
};

// À changer à chaque modification de cette page.
const MISE_A_JOUR = "28 octobre 2026";

// Objet prérempli : la demande arrive identifiée dans la boîte de la boutique.
const MAIL_DROITS = `mailto:${CONTACT_BOUTIQUE.email}?subject=${encodeURIComponent(
  "Mes données personnelles",
)}`;

// Les durées sont écrites pour suivre un deux-points (« 3 ans… »,
// « jusqu'à… ») ; ici, elles commencent la phrase.
function majuscule(texte: string) {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// Composant serveur. « L'essentiel » résume la page en cinq réponses ; le
// détail suit, un usage des données par carte.
export default function ConfidentialitePage() {
  return (
    <PageLegale
      titre="Politique de confidentialité"
      introduction="Quelles données nous collectons, pourquoi, combien de temps nous les gardons et comment exercer vos droits."
      miseAJour={MISE_A_JOUR}
    >
      <SectionLegale titre="L'essentiel">
        <Fiche>
          <Ligne libelle="À quoi servent vos données&nbsp;?">
            Uniquement à traiter vos devis, vos commandes et votre compte
            professionnel, et à protéger les formulaires contre les robots.
          </Ligne>
          <Ligne libelle="Sont-elles revendues ou utilisées pour la publicité&nbsp;?">
            Non, jamais. Le site ne mesure pas non plus votre navigation.
          </Ligne>
          <Ligne libelle="Qui y a accès&nbsp;?">
            Cleacode et les prestataires techniques du site&nbsp;: hébergement,
            paiement, envoi des e-mails, protection contre les robots.
          </Ligne>
          <Ligne libelle="Et vos justificatifs&nbsp;?">
            Ils sont conservés avec votre commande. Ceux qui ne sont rattachés à
            aucune commande sont effacés automatiquement au bout de{" "}
            {DELAI_GRACE_JUSTIFICATIFS_HEURES}&nbsp;heures.
          </Ligne>
          <Ligne libelle="Comment exercer vos droits&nbsp;?">
            Écrivez à <a href={MAIL_DROITS}>{CONTACT_BOUTIQUE.email}</a>&nbsp;:
            nous vous répondons dans un délai d&apos;un mois.
          </Ligne>
        </Fiche>
      </SectionLegale>

      <SectionLegale titre="Responsable du traitement">
        <p>Vos données sont traitées par&nbsp;:</p>
        <Fiche>
          <Ligne libelle="Nom commercial">{INFOS_LEGALES.nomCommercial}</Ligne>
          <Ligne libelle="Raison sociale">{INFOS_LEGALES.raisonSociale}</Ligne>
          <Ligne libelle="Adresse">
            <Adresse texte={CONTACT_BOUTIQUE.adresse} />
          </Ligne>
          <Ligne libelle="Email">
            <a href={`mailto:${CONTACT_BOUTIQUE.email}`}>
              {CONTACT_BOUTIQUE.email}
            </a>
          </Ligne>
        </Fiche>
        <p>
          Les informations légales complètes figurent dans les{" "}
          <Link href="/mentions-legales">mentions légales</Link>.
        </p>
      </SectionLegale>

      <SectionLegale titre="Ce que nous collectons et pourquoi">
        <p>
          Sauf mention contraire dans le formulaire, les informations demandées
          sont nécessaires&nbsp;: sans elles, nous ne pouvons pas traiter votre
          demande.
        </p>

        <Carte titre="Demande de devis">
          <Ligne libelle="Données">
            Prénom, nom, e-mail, téléphone et deux photos de la clé.
          </Ligne>
          <Ligne libelle="Utilisation">
            Étudier votre demande, vous envoyer un devis et, si vous
            l&apos;acceptez, le facturer.
          </Ligne>
          <Ligne libelle="Base légale">
            Les mesures précontractuelles que vous demandez.
          </Ligne>
          <Ligne libelle="Conservation">
            {majuscule(DUREES_CONSERVATION.demandesDevis)}.
          </Ligne>
        </Carte>

        <Carte titre="Commande">
          <Ligne libelle="Données">
            Prénom, nom, e-mail, téléphone, adresse postale et, pour certaines
            clés, des justificatifs (par exemple la carte de propriété).
          </Ligne>
          <Ligne libelle="Utilisation">
            Préparer, expédier et facturer votre commande.
          </Ligne>
          <Ligne libelle="Base légale">
            Le contrat de vente, et l&apos;obligation légale de conserver les
            factures.
          </Ligne>
          <Ligne libelle="Conservation">
            {majuscule(DUREES_CONSERVATION.commandes)}, justificatifs compris.
            Un justificatif envoyé mais rattaché à aucune commande est effacé
            automatiquement au bout de {DELAI_GRACE_JUSTIFICATIFS_HEURES}
            &nbsp;heures.
          </Ligne>
        </Carte>

        <Carte titre="Compte professionnel">
          <Ligne libelle="Données">
            E-mail, société, téléphone et adresses. Votre mot de passe
            n&apos;est jamais stocké en clair.
          </Ligne>
          <Ligne libelle="Utilisation">
            Vous donner accès à l&apos;espace réservé aux professionnels.
          </Ligne>
          <Ligne libelle="Base légale">
            Le contrat d&apos;accès à l&apos;espace professionnel.
          </Ligne>
          <Ligne libelle="Conservation">
            {majuscule(DUREES_CONSERVATION.comptesPro)}.
          </Ligne>
        </Carte>

        <Carte titre="Paiement">
          <Ligne libelle="Données">
            Les identifiants de paiement et de remboursement transmis par
            Stripe. Nous n&apos;avons jamais accès à votre numéro de carte.
          </Ligne>
          <Ligne libelle="Utilisation">
            Encaisser votre paiement et, s&apos;il y a lieu, vous rembourser.
          </Ligne>
          <Ligne libelle="Base légale">
            Le contrat, et l&apos;obligation légale de conserver les pièces
            comptables.
          </Ligne>
          <Ligne libelle="Conservation">
            Aussi longtemps que le devis ou la commande correspondants.
          </Ligne>
        </Carte>

        <Carte titre="Protection des formulaires">
          <Ligne libelle="Données">
            Votre adresse IP et des informations techniques sur votre
            navigateur, analysées par Cloudflare Turnstile.
          </Ligne>
          <Ligne libelle="Utilisation">
            Repérer et bloquer les envois automatiques par des robots.
          </Ligne>
          <Ligne libelle="Base légale">
            Notre intérêt légitime à protéger le site contre les abus.
          </Ligne>
          <Ligne libelle="Conservation">
            Le résultat de la vérification est gardé dans un cookie de votre
            navigateur (voir <a href="#cookies">Cookies et stockage local</a>).
          </Ligne>
        </Carte>
      </SectionLegale>

      <SectionLegale titre="Qui a accès à vos données">
        <p>
          Vos données ne sont ni vendues ni utilisées à des fins publicitaires.
          Elles sont accessibles à Cleacode et aux prestataires techniques
          suivants, qui font fonctionner le site&nbsp;:
        </p>
        <Fiche>
          <Ligne libelle="Supabase">
            Base de données, comptes et fichiers, hébergés en Irlande (Union
            européenne).
          </Ligne>
          <Ligne libelle="Vercel">Hébergement du site.</Ligne>
          <Ligne libelle="Stripe">Paiement en ligne et remboursements.</Ligne>
          <Ligne libelle="Resend">
            Envoi des e-mails&nbsp;: devis, confirmation de commande, commande
            prête.
          </Ligne>
          <Ligne libelle="Cloudflare">Protection anti-robot Turnstile.</Ligne>
        </Fiche>
        <p>
          La carte de la page d&apos;accueil charge ses fonds de carte depuis
          OpenStreetMap&nbsp;: votre adresse IP est alors transmise à ce
          service, comme pour tout contenu chargé depuis un autre site.
        </p>
      </SectionLegale>

      <SectionLegale titre="Transferts hors de l'Union européenne">
        <p>
          Certains de ces prestataires sont établis aux États-Unis. Les
          transferts de données reposent alors sur les garanties prévues par le
          RGPD, par exemple les clauses contractuelles types de la Commission
          européenne. Vous pouvez en obtenir une copie en nous écrivant.
        </p>
      </SectionLegale>

      <SectionLegale titre="Cookies et stockage local" id="cookies">
        <p>
          Ce site n&apos;utilise aucun cookie publicitaire ni outil de mesure
          d&apos;audience. Il utilise uniquement&nbsp;:
        </p>
        <Fiche>
          <Ligne libelle="Vérification anti-robot">
            Un cookie technique signé, posé après la vérification, qui atteste
            qu&apos;elle a réussi.
          </Ligne>
          <Ligne libelle="Compte professionnel">
            Des cookies de session, si vous vous connectez à votre compte.
          </Ligne>
          <Ligne libelle="Panier">
            Le stockage local de votre navigateur, qui mémorise son contenu. Ces
            données restent sur votre appareil&nbsp;: videz le panier ou les
            données du site pour les effacer.
          </Ligne>
        </Fiche>
        <p>
          Ces dispositifs sont nécessaires au fonctionnement du site&nbsp;: ils
          ne demandent pas votre consentement, c&apos;est pourquoi aucun bandeau
          cookies ne s&apos;affiche.
        </p>
      </SectionLegale>

      <SectionLegale titre="Vos droits">
        <p>Vous pouvez nous demander à tout moment de&nbsp;:</p>
        <ul>
          <li>
            vous donner accès à vos données et vous en remettre une copie&nbsp;;
          </li>
          <li>les corriger&nbsp;;</li>
          <li>les effacer&nbsp;;</li>
          <li>limiter leur utilisation.</li>
        </ul>
        <p>
          Lorsque la loi le permet, vous pouvez aussi vous opposer à leur
          utilisation, ou demander à les récupérer dans un format réutilisable
          (portabilité).
        </p>
        <p>
          Écrivez à <a href={MAIL_DROITS}>{CONTACT_BOUTIQUE.email}</a> ou par
          courrier au {CONTACT_BOUTIQUE.adresse}. Nous vous répondons dans un
          délai d&apos;un mois.
        </p>
        <p>
          Sans réponse dans ce délai, ou si vous estimez que vos droits ne sont
          pas respectés, vous pouvez{" "}
          <a href="https://www.cnil.fr/fr/adresser-une-plainte">
            adresser une plainte à la CNIL
          </a>
          .
        </p>
      </SectionLegale>
    </PageLegale>
  );
}
