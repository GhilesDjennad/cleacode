import type { Metadata } from "next";
import Link from "next/link";
import {
  ACompleter,
  Adresse,
  Encadre,
  Fiche,
  Ligne,
} from "@/components/legal/BlocsLegaux";
import { PageLegale, SectionLegale } from "@/components/legal/PageLegale";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { DELAI_REFUS_AUTOMATIQUE_JOURS } from "@/lib/devis/delais";
import { INFOS_LEGALES } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Conditions générales de vente",
  description:
    "Conditions applicables aux commandes et aux devis passés sur le site Cleacode.",
};

// À changer à chaque modification de cette page.
const MISE_A_JOUR = "28 octobre 2026";

// Composant serveur. Les passages <ACompleter> dépendent des règles
// commerciales de l'entreprise : à remplacer par le texte validé avant la mise
// en ligne (ils s'affichent en ambre pour ne pas être oubliés).
export default function CgvPage() {
  return (
    <PageLegale
      titre="Conditions générales de vente"
      introduction="Les règles qui s'appliquent quand vous commandez une clé ou payez un devis sur ce site."
      miseAJour={MISE_A_JOUR}
      numeroter
    >
      <SectionLegale titre="Objet">
        <p>
          Les présentes conditions générales de vente s&apos;appliquent aux
          commandes et aux devis payés sur ce site. En passant commande ou en
          payant un devis, vous reconnaissez les avoir lues et acceptées.
        </p>
      </SectionLegale>

      <SectionLegale titre="Le vendeur">
        <p>Les ventes sont conclues par&nbsp;:</p>
        <Fiche>
          <Ligne libelle="Nom commercial">{INFOS_LEGALES.nomCommercial}</Ligne>
          <Ligne libelle="Raison sociale">{INFOS_LEGALES.raisonSociale}</Ligne>
          <Ligne libelle="Adresse">
            <Adresse texte={CONTACT_BOUTIQUE.adresse} />
          </Ligne>
          <Ligne libelle="Téléphone">
            <a
              href={`tel:${CONTACT_BOUTIQUE.telephone}`}
              className="whitespace-nowrap tabular-nums"
            >
              {CONTACT_BOUTIQUE.telephoneAffiche}
            </a>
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

      <SectionLegale titre="Produits et prestations">
        <p>
          Le site permet de commander des clés du catalogue et de demander un
          devis pour la reproduction d&apos;une clé à partir de photos.
        </p>
      </SectionLegale>

      <SectionLegale titre="Prix">
        <p>
          Les prix sont indiqués en euros.{" "}
          <ACompleter>
            prix TTC ou mention de franchise de TVA, et frais d&apos;envoi
            éventuels.
          </ACompleter>
        </p>
      </SectionLegale>

      <SectionLegale titre="Devis">
        <p>
          Après votre demande, vous recevez un devis par e-mail, avec un lien
          pour le consulter. Il est valable {DELAI_REFUS_AUTOMATIQUE_JOURS}
          &nbsp;jours à compter de son envoi&nbsp;: passé ce délai sans réponse,
          il est considéré comme refusé. Depuis ce lien, vous pouvez le payer
          par carte bancaire ou le refuser.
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
          Si ces justificatifs sont manquants ou non conformes&nbsp;:{" "}
          <ACompleter>commande suspendue, ou annulée et remboursée.</ACompleter>
        </p>
      </SectionLegale>

      <SectionLegale titre="Livraison et retrait">
        <p>
          <ACompleter>
            retrait en boutique ou envoi, délais et frais.
          </ACompleter>
        </p>
      </SectionLegale>

      <SectionLegale titre="Droit de rétractation">
        <p>
          <ACompleter>
            délai de 14 jours et marche à suivre, ou absence de ce droit pour
            les clés fabriquées selon vos indications.
          </ACompleter>
        </p>
      </SectionLegale>

      <SectionLegale titre="Garanties légales">
        <p>
          Les produits bénéficient de la garantie légale de conformité (articles
          L.217-3 et suivants du Code de la consommation) et de la garantie
          contre les vices cachés (articles 1641 et suivants du Code civil).
        </p>
        <Encadre>
          <p>
            <ACompleter>
              texte de l&apos;encadré obligatoire, en annexe à l&apos;article
              D.211-2 du Code de la consommation.
            </ACompleter>
          </p>
        </Encadre>
      </SectionLegale>

      <SectionLegale titre="Remboursements">
        <p>
          Lorsqu&apos;un remboursement est accordé, il est effectué sur le moyen
          de paiement utilisé pour la commande. Selon votre banque, il peut
          mettre quelques jours à apparaître sur votre relevé.
        </p>
      </SectionLegale>

      <SectionLegale titre="Clients professionnels">
        <p>
          <ACompleter>
            conditions des comptes professionnels (catalogue FORD, facturation
            mensuelle, prix professionnels).
          </ACompleter>
        </p>
      </SectionLegale>

      <SectionLegale titre="Médiation de la consommation">
        <p>
          En cas de litige, vous pouvez recourir gratuitement à un médiateur de
          la consommation.
        </p>
        <Fiche>
          <Ligne libelle="Médiateur">
            <ACompleter>nom</ACompleter>
          </Ligne>
          <Ligne libelle="Adresse">
            <ACompleter>adresse postale</ACompleter>
          </Ligne>
          <Ligne libelle="Site internet">
            <ACompleter>adresse du site</ACompleter>
          </Ligne>
        </Fiche>
      </SectionLegale>

      <SectionLegale titre="Données personnelles">
        <p>
          Le traitement de vos données personnelles est décrit dans notre{" "}
          <Link href="/confidentialite">politique de confidentialité</Link>.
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
