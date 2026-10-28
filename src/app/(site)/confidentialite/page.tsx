import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageLegale, SectionLegale } from "@/components/legal/PageLegale";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { DELAI_GRACE_JUSTIFICATIFS_HEURES } from "@/lib/conservation";
import { DUREES_CONSERVATION, INFOS_LEGALES } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Comment Cleacode collecte, utilise et protège vos données personnelles.",
};

const LIEN = "underline underline-offset-4";
const MISE_A_JOUR = "28 octobre 2026";

type ListeProps = {
  children: ReactNode;
};

function Liste({ children }: ListeProps) {
  return <ul className="list-disc space-y-2 pl-5">{children}</ul>;
}

export default function ConfidentialitePage() {
  return (
    <PageLegale titre="Politique de confidentialité" miseAJour={MISE_A_JOUR}>
      <SectionLegale titre="Responsable du traitement">
        <p>
          Les données personnelles collectées sur ce site sont traitées par{" "}
          {INFOS_LEGALES.nomCommercial} ({INFOS_LEGALES.raisonSociale}),{" "}
          {CONTACT_BOUTIQUE.adresse}. Contact :{" "}
          <a href={`mailto:${CONTACT_BOUTIQUE.email}`} className={LIEN}>
            {CONTACT_BOUTIQUE.email}
          </a>
          . Les informations légales complètes figurent dans les{" "}
          <Link href="/mentions-legales" className={LIEN}>
            mentions légales
          </Link>
          .
        </p>
      </SectionLegale>

      <SectionLegale titre="Données collectées et finalités">
        <Liste>
          <li>
            <strong>Demande de devis :</strong> prénom, nom, e-mail, téléphone
            et deux photos de la clé, pour étudier votre demande, vous envoyer
            un devis et, si vous l&apos;acceptez, le facturer.
          </li>
          <li>
            <strong>Commande :</strong> prénom, nom, e-mail, téléphone, adresse
            postale et, pour certaines clés, des documents justificatifs (par
            exemple la carte de propriété), pour préparer, expédier et facturer
            votre commande.
          </li>
          <li>
            <strong>Compte professionnel :</strong> e-mail, société, téléphone
            et adresses, pour accéder à l&apos;espace réservé aux
            professionnels. Votre mot de passe n&apos;est jamais stocké en
            clair.
          </li>
          <li>
            <strong>Paiement :</strong> le paiement est traité par Stripe. Nous
            n&apos;avons jamais accès à votre numéro de carte : nous conservons
            seulement les identifiants de paiement et de remboursement.
          </li>
          <li>
            <strong>Sécurité des formulaires :</strong> un contrôle anti-robot
            (Cloudflare Turnstile) protège les formulaires contre les envois
            automatiques.
          </li>
        </Liste>
        <p>
          Ces traitements reposent sur l&apos;exécution de votre demande ou de
          votre contrat (devis, commande, compte), sur nos obligations légales
          (comptabilité) et sur notre intérêt légitime à protéger le site contre
          les abus.
        </p>
      </SectionLegale>

      <SectionLegale titre="Destinataires et prestataires">
        <p>
          Vos données ne sont ni vendues ni utilisées à des fins publicitaires.
          Elles sont accessibles à Cleacode et aux prestataires techniques
          suivants :
        </p>
        <Liste>
          <li>
            <strong>Supabase :</strong> base de données, authentification et
            stockage des fichiers, hébergés en Irlande (Union européenne).
          </li>
          <li>
            <strong>Vercel :</strong> hébergement du site.
          </li>
          <li>
            <strong>Stripe :</strong> paiement en ligne et remboursements.
          </li>
          <li>
            <strong>Resend :</strong> envoi des e-mails (devis, confirmation de
            commande, commande prête).
          </li>
          <li>
            <strong>Cloudflare :</strong> contrôle anti-robot Turnstile.
          </li>
        </Liste>
        <p>
          La carte de la page d&apos;accueil charge ses fonds de carte depuis
          OpenStreetMap et ses icônes depuis unpkg.com : votre adresse IP est
          alors transmise à ces services, comme pour tout contenu chargé depuis
          un autre site.
        </p>
      </SectionLegale>

      <SectionLegale titre="Transferts hors de l'Union européenne">
        <p>
          Certains de ces prestataires sont établis aux États-Unis. Les
          transferts de données reposent alors sur les garanties prévues par le
          RGPD, par exemple les clauses contractuelles types de la Commission
          européenne.
        </p>
      </SectionLegale>

      <SectionLegale titre="Durées de conservation">
        <Liste>
          <li>
            Demandes de devis (coordonnées et photos) :{" "}
            {DUREES_CONSERVATION.demandesDevis}.
          </li>
          <li>
            Commandes, factures et justificatifs joints :{" "}
            {DUREES_CONSERVATION.commandes}.
          </li>
          <li>Comptes professionnels : {DUREES_CONSERVATION.comptesPro}.</li>
          <li>
            Justificatifs envoyés mais non rattachés à une commande : supprimés
            automatiquement après {DELAI_GRACE_JUSTIFICATIFS_HEURES} heures.
          </li>
        </Liste>
      </SectionLegale>

      <SectionLegale titre="Cookies et stockage local">
        <p>
          Ce site n&apos;utilise aucun cookie publicitaire ni outil de mesure
          d&apos;audience. Il utilise uniquement :
        </p>
        <Liste>
          <li>
            un cookie technique signé, posé après la vérification anti-robot,
            qui atteste que celle-ci a réussi ;
          </li>
          <li>
            des cookies de session, si vous vous connectez à un compte
            professionnel ;
          </li>
          <li>
            le stockage local de votre navigateur, pour mémoriser le contenu de
            votre panier. Ces données restent sur votre appareil : vous pouvez
            les supprimer en vidant le panier ou les données du site.
          </li>
        </Liste>
        <p>
          Ces dispositifs sont nécessaires au fonctionnement du site : ils ne
          demandent pas votre consentement.
        </p>
      </SectionLegale>

      <SectionLegale titre="Vos droits">
        <p>
          Vous pouvez demander l&apos;accès à vos données, leur rectification,
          leur effacement ou la limitation de leur traitement, vous opposer à ce
          traitement et, lorsque la loi le permet, demander leur portabilité.
          Écrivez-nous à{" "}
          <a href={`mailto:${CONTACT_BOUTIQUE.email}`} className={LIEN}>
            {CONTACT_BOUTIQUE.email}
          </a>{" "}
          ou par courrier à {CONTACT_BOUTIQUE.adresse}.
        </p>
        <p>
          Si vous estimez, après nous avoir contactés, que vos droits ne sont
          pas respectés, vous pouvez introduire une réclamation auprès de la
          CNIL (
          <a href="https://www.cnil.fr" className={LIEN}>
            cnil.fr
          </a>
          ).
        </p>
      </SectionLegale>
    </PageLegale>
  );
}
