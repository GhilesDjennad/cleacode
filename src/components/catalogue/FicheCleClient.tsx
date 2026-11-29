"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ScanSearch } from "lucide-react";
import {
  FormulaireCommandeCle,
  type Exigences,
} from "@/components/catalogue/FormulaireCommandeCle";
import {
  classesColonnePhoto,
  classesGrilleFiche,
  classesPageFiche,
} from "@/components/catalogue/GabaritFiche";
import { PhotoCle } from "@/components/catalogue/PhotoCle";
import { useClientConnecte } from "@/hooks/useClientConnecte";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
import { getPrixEffectif } from "@/lib/catalogue/prix";
import {
  ADRESSE_CATALOGUE,
  lireRetourCatalogue,
} from "@/lib/catalogue/retourCatalogue";
import type { CleBrevetee } from "@/lib/types/catalogue";

// Codes de la colonne « prerequis ». « N° DE CARTE OU JUSTIFICATIFS » est
// volontairement ignoré.
const PREREQUIS = {
  numeroCle: "FOURNIR LE N° DE CLE",
  carte: "FOURNIR CARTE OU JUSTIFICATIFS",
  cleModele: "CLE MODELE A FOURNIR OBLIGATOIREMENT",
  supplementSiPerte: "SI PERTE CARTE = RENOUVELLEMENT PAYANT",
} as const;

function lireExigences(prerequis: string[]): Exigences {
  return {
    numeroCle: prerequis.includes(PREREQUIS.numeroCle),
    carte: prerequis.includes(PREREQUIS.carte),
    cleModele: prerequis.includes(PREREQUIS.cleModele),
    supplementSiPerte: prerequis.includes(PREREQUIS.supplementSiPerte),
  };
}

// Expliqué sur la page plutôt que dans une infobulle : l'information compte
// pour choisir la bonne clé, et une infobulle se rate sur mobile.
const TYPES: Record<string, { nom: string; description: string }> = {
  PASSE: {
    nom: "Clé passe",
    description:
      "Elle ouvre plusieurs serrures différentes, par exemple les accès d'un immeuble ou de locaux.",
  },
  INDIVIDUELLE: {
    nom: "Clé individuelle",
    description:
      "Elle ouvre une seule serrure, celle de votre logement ou de votre local.",
  },
};

function decrireType(type: string) {
  return (
    TYPES[type] ?? {
      nom: type.charAt(0) + type.slice(1).toLowerCase(),
      description: "",
    }
  );
}

function formaterDelai(delai: string | number) {
  return typeof delai === "number"
    ? `${delai} ${delai > 1 ? "jours" : "jour"}`
    : delai;
}

// L'adresse du catalogue vit dans le navigateur : côté serveur, et pendant
// l'hydratation, on part du début du catalogue.
const ignorerAbonnement = () => () => {};
const retourParDefaut = () => ADRESSE_CATALOGUE;

type FicheCleClientProps = {
  cle: CleBrevetee;
};

export function FicheCleClient({ cle }: FicheCleClientProps) {
  const { estPro } = useClientConnecte();
  const retour = useSyncExternalStore(
    ignorerAbonnement,
    lireRetourCatalogue,
    retourParDefaut,
  );

  const nomCle = `${cle.marquePrincipale} ${cle.modele}`;
  const prixUnitaire = getPrixEffectif(cle, estPro);
  const prixPro = estPro && cle.prixPro !== undefined;
  const exigences = lireExigences(cle.prerequis);
  const type = decrireType(cle.type);

  const aFournir = [
    exigences.numeroCle && "le numéro de la clé",
    exigences.carte && "la carte de propriété, ou des justificatifs",
    exigences.cleModele && "la clé modèle, par courrier",
  ].filter((element): element is string => Boolean(element));

  return (
    <main id="contenu" className={classesPageFiche}>
      <Link
        href={retour}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Catalogue des clés brevetées
      </Link>

      <div className={classesGrilleFiche}>
        <div className={classesColonnePhoto}>
          <PhotoCle
            urlImage={getUrlPhotoCleBrevetee(cle.image) ?? undefined}
            nom={nomCle}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <header>
            <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {nomCle}
            </h1>
            {cle.marqueAlternative && (
              <p className="mt-1 text-muted-foreground">
                {cle.marqueAlternative}
              </p>
            )}
            <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
              <span className="text-3xl font-bold text-primary tabular-nums">
                {formaterPrix(prixUnitaire)}
              </span>
              <span className="text-sm text-muted-foreground">
                l&apos;unité{prixPro && ", prix professionnel"}
              </span>
            </p>
          </header>

          {/* Les repères de la clé, en liste libellé/valeur */}
          <dl className="divide-y border-y">
            <Info libelle="Référence">
              <span className="font-medium tabular-nums select-all">
                {cle.reference}
              </span>
            </Info>
            <Info libelle="Type">
              <span className="font-medium">{type.nom}</span>
              {type.description && (
                <span className="mt-0.5 block text-sm text-pretty text-muted-foreground">
                  {type.description}
                </span>
              )}
            </Info>
            {cle.delaiLivraison ? (
              <Info libelle="Délai de livraison">
                <span className="font-medium">
                  {formaterDelai(cle.delaiLivraison)}
                </span>
              </Info>
            ) : null}
            {aFournir.length > 0 && (
              <Info libelle="À fournir">
                <ul className="flex flex-col gap-0.5">
                  {aFournir.map((element) => (
                    <li key={element} className="first-letter:uppercase">
                      {element}
                    </li>
                  ))}
                </ul>
              </Info>
            )}
          </dl>

          {cle.designation && (
            <section
              aria-labelledby="titre-identification"
              className="rounded-xl border bg-card p-4 sm:p-5"
            >
              <h2
                id="titre-identification"
                className="flex items-center gap-2 font-semibold"
              >
                <ScanSearch
                  aria-hidden="true"
                  className="size-5 text-primary"
                />
                Pour reconnaître cette clé
              </h2>
              <p className="mt-2 text-sm text-pretty whitespace-pre-line text-muted-foreground">
                {cle.designation}
              </p>
            </section>
          )}

          <FormulaireCommandeCle
            cle={cle}
            nomCle={nomCle}
            prixUnitaire={prixUnitaire}
            estPro={estPro}
            exigences={exigences}
            retour={retour}
          />
        </div>
      </div>
    </main>
  );
}

function Info({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 py-3 sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-muted-foreground sm:pt-0.5">{libelle}</dt>
      <dd>{children}</dd>
    </div>
  );
}
