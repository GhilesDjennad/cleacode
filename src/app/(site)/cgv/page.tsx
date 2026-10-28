import type { Metadata } from "next";
import Link from "next/link";
import { PageLegale, SectionLegale } from "@/components/legal/PageLegale";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { DELAI_REFUS_AUTOMATIQUE_JOURS } from "@/lib/devis/delais";
import { INFOS_LEGALES } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Conditions générales de vente",
  description:
    "Conditions applicables aux commandes et aux devis passés sur le site Cleacode.",
};

const LIEN = "underline underline-offset-4";
const MISE_A_JOUR = "28 octobre 2026";

// Les passages entre crochets dépendent des règles commerciales de l'entreprise
// (TVA, livraison, rétractation, médiation, clients professionnels) : à
// remplacer par le texte validé avant la mise en ligne.
export default function CgvPage() {
  return (
    <PageLegale titre="Conditions générales de vente" miseAJour={MISE_A_JOUR}>
      <SectionLegale titre="Objet">
        <p>
          Les présentes conditions générales de vente s&apos;appliquent aux
          commandes et aux devis payés sur ce site. En passant commande ou en
          payant un devis, vous reconnaissez les avoir lues et acceptées.
        </p>
      </SectionLegale>

      <SectionLegale titre="Le vendeur">
        <p>
          Les ventes sont conclues par {INFOS_LEGALES.nomCommercial} (
          {INFOS_LEGALES.raisonSociale}), {CONTACT_BOUTIQUE.adresse}. Téléphone
          : {CONTACT_BOUTIQUE.telephoneAffiche}. E-mail :{" "}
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

      <SectionLegale titre="Produits et prestations">
        <p>
          Le site permet de commander des clés du catalogue et de demander un
          devis pour la reproduction d&apos;une clé à partir de photos.
        </p>
      </SectionLegale>

      <SectionLegale titre="Prix">
        <p>Les prix sont indiqués en euros. [À COMPLÉTER]</p>
      </SectionLegale>

      <SectionLegale titre="Devis">
        <p>
          Après votre demande, vous recevez un devis par e-mail, avec un lien
          pour le consulter. Il est valable {DELAI_REFUS_AUTOMATIQUE_JOURS}{" "}
          jours à compter de son envoi : passé ce délai sans réponse, il est
          considéré comme refusé. Depuis ce lien, vous pouvez le payer par carte
          bancaire ou le refuser.
        </p>
      </SectionLegale>

      <SectionLegale titre="Commande et paiement">
        <p>
          Le paiement s&apos;effectue en ligne par carte bancaire, via la
          plateforme sécurisée Stripe. Cleacode n&apos;a jamais accès à votre
          numéro de carte. Un e-mail de confirmation vous est envoyé, puis un
          second e-mail lorsque votre commande est prête.
        </p>
      </SectionLegale>

      <SectionLegale titre="Justificatifs">
        <p>
          La reproduction de certaines clés est soumise à la présentation de
          justificatifs (par exemple la carte de propriété), demandés lors de la
          commande.
        </p>
        <p>
          Si ces justificatifs sont manquants ou non conformes : [À COMPLÉTER]
        </p>
      </SectionLegale>

      <SectionLegale titre="Livraison et retrait">
        <p>[À COMPLÉTER]</p>
      </SectionLegale>

      <SectionLegale titre="Droit de rétractation">
        <p>[À COMPLÉTER]</p>
      </SectionLegale>

      <SectionLegale titre="Garanties légales">
        <p>
          Les produits bénéficient de la garantie légale de conformité (articles
          L.217-3 et suivants du Code de la consommation) et de la garantie
          contre les vices cachés (articles 1641 et suivants du Code civil).
        </p>
      </SectionLegale>

      <SectionLegale titre="Remboursements">
        <p>
          Lorsqu&apos;un remboursement est accordé, il est effectué sur le moyen
          de paiement utilisé pour la commande. Selon votre banque, il peut
          mettre quelques jours à apparaître sur votre relevé.
        </p>
      </SectionLegale>

      <SectionLegale titre="Clients professionnels">
        <p>[À COMPLÉTER]</p>
      </SectionLegale>

      <SectionLegale titre="Médiation de la consommation">
        <p>
          En cas de litige, vous pouvez recourir gratuitement à un médiateur de
          la consommation. Médiateur : [À COMPLÉTER]
        </p>
      </SectionLegale>

      <SectionLegale titre="Données personnelles">
        <p>
          Le traitement de vos données personnelles est décrit dans notre{" "}
          <Link href="/confidentialite" className={LIEN}>
            politique de confidentialité
          </Link>
          .
        </p>
      </SectionLegale>

      <SectionLegale titre="Droit applicable">
        <p>
          Les présentes conditions sont soumises au droit français. En cas de
          litige, nous vous invitons à nous contacter en priorité pour
          rechercher une solution amiable.
        </p>
      </SectionLegale>
    </PageLegale>
  );
}
