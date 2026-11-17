import Image from "next/image";
import { FileSignature, House, IdCard } from "lucide-react";

const documents = [
  { icone: IdCard, titre: "Une pièce d'identité" },
  {
    icone: House,
    titre: "Une attestation de domicile",
    precision: "De moins de 3 mois",
  },
  {
    icone: FileSignature,
    titre: "Une attestation sur l'honneur",
    precision: "Complétée et signée",
  },
];

// Trois vraies cartes de propriété (Vachette, ABUS, DOM), fond transparent :
// /public/images/cles/cartes-de-propriete.webp
const CARTES = {
  src: "/images/cles/cartes-de-propriete.webp",
  largeur: 731,
  hauteur: 437,
} as const;

// Décorative (alt vide) : le texte du bloc dit déjà tout. Comme la carte dessinée
// avant elle, elle est à moitié sortie du cadre : le -mb-[15%] (15 % de sa largeur,
// soit le quart bas de l'image) est coupé par le overflow-hidden du bloc.
function CartesDeProprieteIllustration() {
  return (
    <div className="mx-auto w-full max-w-sm">
      <Image
        src={CARTES.src}
        alt=""
        width={CARTES.largeur}
        height={CARTES.hauteur}
        sizes="(min-width: 768px) 384px, 80vw"
        className="-mb-[15%] h-auto w-full drop-shadow-lg"
      />
    </div>
  );
}

export function PresentationEtDossierClesBrevetees() {
  return (
    <section aria-labelledby="cle-brevetee-titre" className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        {/* Définition : le titre à gauche, l'explication à droite */}
        <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
          <h2
            id="cle-brevetee-titre"
            className="text-2xl font-bold text-balance sm:text-3xl"
          >
            Qu&apos;est-ce qu&apos;une clé brevetée ?
          </h2>
          <div className="flex flex-col gap-3">
            <p className="text-lg font-medium text-pretty sm:text-xl">
              Une clé brevetée est une clé protégée : sa reproduction est
              strictement encadrée.
            </p>
            <p className="text-pretty text-muted-foreground">
              La carte de propriété est normalement exigée. C&apos;est une
              mesure de sécurité : seul le propriétaire légitime peut faire
              reproduire sa clé.
            </p>
          </div>
        </div>

        {/* Les deux façons de justifier la propriété, avec les mêmes mots que le
          formulaire de commande */}
        <p className="mt-12 mb-4 text-sm font-medium text-muted-foreground">
          Deux façons de prouver que la clé est à vous :
        </p>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-0">
          <div className="flex flex-col overflow-hidden rounded-2xl border bg-card pt-6 pr-6 pl-6">
            <h3 className="text-lg font-semibold">
              J&apos;ai ma carte de propriété
            </h3>
            <p className="mt-2 text-sm text-pretty text-muted-foreground">
              Joignez-en une photo ou un scan à votre commande. C&apos;est le
              document de référence : le dossier alternatif n&apos;est alors pas
              nécessaire.
            </p>
            <div className="mt-auto pt-8">
              <CartesDeProprieteIllustration />
            </div>
          </div>

          <div className="flex items-center gap-3 md:flex-col md:px-4">
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-border md:h-auto md:w-px"
            />
            <span className="text-sm font-medium text-muted-foreground">
              ou
            </span>
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-border md:h-auto md:w-px"
            />
          </div>

          <div className="flex flex-col rounded-2xl border bg-card p-6">
            <h3 className="text-lg font-semibold">
              Je n&apos;ai pas ma carte de propriété
            </h3>
            <p className="mt-2 text-sm text-pretty text-muted-foreground">
              Un dossier alternatif est accepté. Joignez ces trois documents à
              votre commande :
            </p>
            <ul role="list" className="mt-4 flex flex-col divide-y">
              {documents.map(({ icone: Icone, titre, precision }) => (
                <li key={titre} className="flex items-center gap-3 py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icone className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm">
                    <span className="block font-medium">{titre}</span>
                    {precision && (
                      <span className="block text-muted-foreground">
                        {precision}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-6 text-sm text-pretty text-muted-foreground">
          Vous joignez vos documents directement sur la fiche de la clé (JPEG,
          PNG ou PDF). Le modèle d&apos;attestation s&apos;y télécharge
          également.
        </p>
      </div>
    </section>
  );
}
