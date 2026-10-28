import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageLegale, SectionLegale } from "@/components/legal/PageLegale";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { HEBERGEUR, INFOS_LEGALES } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Informations légales sur l'éditeur et l'hébergeur du site Cleacode.",
};

const LIEN = "underline underline-offset-4";

type LigneProps = {
  libelle: string;
  children: ReactNode;
};

function Ligne({ libelle, children }: LigneProps) {
  return (
    <>
      <dt className="text-muted-foreground">{libelle}</dt>
      <dd>{children}</dd>
    </>
  );
}

export default function MentionsLegalesPage() {
  return (
    <PageLegale titre="Mentions légales">
      <SectionLegale titre="Éditeur du site">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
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
          <Ligne libelle="Adresse">{CONTACT_BOUTIQUE.adresse}</Ligne>
          <Ligne libelle="Téléphone">
            <a href={`tel:${CONTACT_BOUTIQUE.telephone}`} className={LIEN}>
              {CONTACT_BOUTIQUE.telephoneAffiche}
            </a>
          </Ligne>
          <Ligne libelle="Email">
            <a href={`mailto:${CONTACT_BOUTIQUE.email}`} className={LIEN}>
              {CONTACT_BOUTIQUE.email}
            </a>
          </Ligne>
          <Ligne libelle="Immatriculation">
            {INFOS_LEGALES.immatriculation}
          </Ligne>
          <Ligne libelle="SIRET">{INFOS_LEGALES.siret}</Ligne>
          <Ligne libelle="TVA intracommunautaire">
            {INFOS_LEGALES.numeroTva}
          </Ligne>
        </dl>
      </SectionLegale>

      <SectionLegale titre="Directeur de la publication">
        <p>{INFOS_LEGALES.directeurPublication}</p>
      </SectionLegale>

      <SectionLegale titre="Hébergeur">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          <Ligne libelle="Nom">{HEBERGEUR.nom}</Ligne>
          <Ligne libelle="Adresse">{HEBERGEUR.adresse}</Ligne>
          <Ligne libelle="Téléphone">{HEBERGEUR.telephone}</Ligne>
        </dl>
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
          <Link href="/confidentialite" className={LIEN}>
            politique de confidentialité
          </Link>
          .
        </p>
      </SectionLegale>
    </PageLegale>
  );
}
