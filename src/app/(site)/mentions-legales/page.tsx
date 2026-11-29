import type { Metadata } from "next";
import Link from "next/link";
import { Adresse, Fiche, Ligne } from "@/components/legal/BlocsLegaux";
import { PageLegale, SectionLegale } from "@/components/legal/PageLegale";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { HEBERGEUR, INFOS_LEGALES } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Informations légales sur l'éditeur et l'hébergeur du site Cleacode.",
};

// À changer à chaque modification de cette page.
const MISE_A_JOUR = "22 novembre 2026";

// Composant serveur. On vient ici chercher une information précise : la page
// se parcourt comme une fiche, libellé à gauche, valeur à droite.
export default function MentionsLegalesPage() {
  return (
    <PageLegale
      titre="Mentions légales"
      introduction="Qui édite ce site, qui l'héberge, et comment nous joindre."
      miseAJour={MISE_A_JOUR}
    >
      <SectionLegale titre="Éditeur du site">
        <Fiche titre="Identité">
          <Ligne libelle="Nom commercial">{INFOS_LEGALES.nomCommercial}</Ligne>
          <Ligne libelle="Raison sociale">{INFOS_LEGALES.raisonSociale}</Ligne>
          <Ligne libelle="Forme juridique">
            {INFOS_LEGALES.formeJuridique}
          </Ligne>
          {INFOS_LEGALES.capitalSocial && (
            <Ligne libelle="Capital social">
              {INFOS_LEGALES.capitalSocial}
            </Ligne>
          )}
          <Ligne libelle="Directeur de la publication">
            {INFOS_LEGALES.directeurPublication}
          </Ligne>
        </Fiche>

        <Fiche titre="Coordonnées">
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

        <Fiche titre="Immatriculation">
          <Ligne libelle="Registre">{INFOS_LEGALES.immatriculation}</Ligne>
          <Ligne libelle="SIRET" numero>
            {INFOS_LEGALES.siret}
          </Ligne>
          <Ligne libelle="TVA intracommunautaire" numero>
            {INFOS_LEGALES.numeroTva}
          </Ligne>
        </Fiche>
      </SectionLegale>

      <SectionLegale titre="Hébergeur">
        <Fiche>
          <Ligne libelle="Nom">{HEBERGEUR.nom}</Ligne>
          <Ligne libelle="Adresse">
            <Adresse texte={HEBERGEUR.adresse} />
          </Ligne>
          <Ligne libelle="Téléphone">
            <span className="tabular-nums">{HEBERGEUR.telephone}</span>
          </Ligne>
        </Fiche>
      </SectionLegale>

      <SectionLegale titre="Propriété intellectuelle">
        <p>
          Les textes, images, logos et autres contenus de ce site sont protégés
          par le droit de la propriété intellectuelle. Toute reproduction ou
          réutilisation sans l&apos;autorisation de Cleacode est interdite.
        </p>
      </SectionLegale>

      <SectionLegale titre="Données personnelles">
        <p>
          Les informations sur l&apos;utilisation de vos données personnelles
          figurent dans notre{" "}
          <Link href="/confidentialite">politique de confidentialité</Link>.
        </p>
      </SectionLegale>
    </PageLegale>
  );
}
