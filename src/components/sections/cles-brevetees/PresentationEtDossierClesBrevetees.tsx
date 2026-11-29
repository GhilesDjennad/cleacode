import Image from "next/image";
import { FileSignature, House, IdCard, Paperclip } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { LienBouton } from "@/components/commun/LienBouton";
import { cn } from "@/lib/utils";

// Les titres des deux cas reprennent mot pour mot les choix du formulaire de
// commande : le visiteur retrouve les mêmes mots au moment de joindre ses fichiers.
const AVEC_CARTE = "J'ai ma carte de propriété";
const SANS_CARTE = "Je n'ai pas ma carte de propriété";

const DOSSIER_ALTERNATIF = [
  { icone: IdCard, titre: "Une pièce d'identité" },
  {
    icone: House,
    titre: "Une attestation de domicile",
    precision: "De moins de 3 mois.",
  },
  {
    icone: FileSignature,
    titre: "Une attestation sur l'honneur",
    precision:
      "Complétée et signée. Le modèle se télécharge sur la fiche de la clé.",
  },
];

// Trois vraies cartes de propriété (Vachette, ABUS, DOM), fond transparent.
const CARTES = {
  src: "/images/cles/cartes-de-propriete.webp",
  largeur: 731,
  hauteur: 437,
} as const;

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

const carte = "flex flex-col rounded-2xl border bg-card p-6 shadow-sm sm:p-8";

// Composant serveur : aucun JavaScript. L'ancre #justificatifs permet d'arriver
// directement ici depuis un autre endroit du site.
export function PresentationEtDossierClesBrevetees() {
  return (
    <Bande fond="page" titreId="justificatifs-titre" id="justificatifs">
      <div className="max-w-2xl">
        <h2
          id="justificatifs-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Ce qu&apos;il faut fournir
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
          Deux façons de prouver que la clé est à vous, selon que vous avez sa
          carte de propriété ou non.
        </p>
      </div>

      <div className="mt-8 grid md:mt-10 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className={carte}>
          <h3 className="text-lg font-semibold text-balance">{AVEC_CARTE}</h3>
          <p className="mt-2 text-sm text-pretty text-muted-foreground">
            Joignez-en une photo ou un scan&nbsp;: aucun autre document
            n&apos;est demandé. Elle est fournie avec la serrure.
          </p>
          {/* Décorative (alt vide) : le texte dit déjà de quoi il s'agit, et la
              marque se lit sur chaque carte. Posée en bas, quelle que soit la
              hauteur de la carte voisine. */}
          <Image
            src={CARTES.src}
            alt=""
            width={CARTES.largeur}
            height={CARTES.hauteur}
            sizes="(min-width: 768px) 400px, 85vw"
            className="mx-auto mt-auto h-auto w-full max-w-xs pt-6 drop-shadow-lg"
          />
        </div>

        <SeparateurOu />

        <div className={carte}>
          <h3 className="text-lg font-semibold text-balance">{SANS_CARTE}</h3>
          <p className="mt-2 text-sm text-pretty text-muted-foreground">
            Un dossier alternatif la remplace. Joignez ces trois
            documents&nbsp;:
          </p>
          <ul role="list" className="mt-4 divide-y">
            {DOSSIER_ALTERNATIF.map(({ icone: Icone, titre, precision }) => (
              <li key={titre} className="flex gap-3 py-3.5 last:pb-0">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                >
                  <Icone className="size-4" />
                </span>
                {/* pt-2 : la première ligne s'aligne sur le centre du rond */}
                <span className="pt-2 text-sm">
                  <span className="block font-medium">{titre}</span>
                  {precision && (
                    <span className="mt-0.5 block text-pretty text-muted-foreground">
                      {precision}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <p className="flex gap-3 text-sm text-pretty text-muted-foreground">
          <Paperclip
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          Vous joignez vos documents directement sur la fiche de la clé&nbsp;:
          JPEG, PNG ou PDF, 10&nbsp;Mo au plus par fichier.
        </p>
        <LienBouton
          href="/cles-brevetees/catalogue"
          size="lg"
          className={cn("h-11 w-full shrink-0 px-5 sm:w-auto", pression)}
        >
          Voir le catalogue
        </LienBouton>
      </div>
    </Bande>
  );
}

// « ou » entre les deux cas : trait horizontal sur mobile, vertical dès md.
function SeparateurOu() {
  return (
    <div className="flex items-center gap-3 py-3 md:flex-col md:px-5 md:py-0">
      <span aria-hidden="true" className="h-px flex-1 bg-border md:w-px" />
      <span className="text-sm font-medium text-muted-foreground">ou</span>
      <span aria-hidden="true" className="h-px flex-1 bg-border md:w-px" />
    </div>
  );
}
