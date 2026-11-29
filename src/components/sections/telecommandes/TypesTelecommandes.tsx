import { Nfc, Phone } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

type TypeTelecommande = {
  titre: string;
  // Ce qui la distingue, et pourquoi cela change la reproduction
  repere: string;
  // Ce qu'il faut pour la reproduire, à la suite de « Reproduction : »
  travail: string;
  // Codes envoyés à trois appuis successifs (illustration seulement)
  codes: readonly [string, string, string];
};

// Les deux cas se comparent : mêmes rubriques, dans le même ordre.
const TELECOMMANDES: TypeTelecommande[] = [
  {
    titre: "Télécommande à code fixe",
    repere:
      "Elle envoie toujours le même code. Le récepteur du portail ou du garage reconnaît donc aussi sa copie.",
    travail:
      "son code est copié dans une télécommande neuve, qui fonctionne aussitôt.",
    codes: ["4821", "4821", "4821"],
  },
  {
    titre: "Télécommande à code tournant",
    repere:
      "Son code change à chaque appui, ce qui empêche de la copier telle quelle.",
    travail:
      "une télécommande compatible doit être enregistrée sur le récepteur de votre portail ou de votre garage.",
    codes: ["4821", "7093", "1566"],
  },
];

// Autre famille de produit : présentée à part, sous la comparaison.
const BADGE = {
  titre: "Badge d'immeuble ou de parking",
  repere: "Il ouvre la porte d'un immeuble, d'un parking ou d'un local.",
  travail:
    "ses données sont recopiées sur un badge vierge, qui fonctionne aussitôt.",
  limite:
    "Certains systèmes bloquent les badges copiés. Le badge supplémentaire se demande alors au syndic ou au gestionnaire de l'immeuble.",
};

const soulignement =
  "rounded-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Composant serveur : aucun JavaScript.
export function TypesTelecommandes() {
  return (
    <Bande fond="page" titreId="types-telecommandes-titre">
      <div className="max-w-2xl">
        <h2
          id="types-telecommandes-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Les télécommandes et badges que nous reproduisons
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
          Tout dépend de la technologie&nbsp;: le code de votre télécommande, ou
          le système d&apos;accès de votre immeuble pour un badge.
        </p>
      </div>

      {/* Dès md, les deux télécommandes reprennent chacune les 4 premières
          rangées de la liste (codes, titre, repère, reproduction) : leurs
          titres et leurs traits s'alignent. Le badge occupe la 5e rangée, sur
          les deux colonnes, et suit lui aussi leurs bords. */}
      <ul
        role="list"
        className="mt-8 grid gap-4 sm:gap-6 md:mt-10 md:grid-cols-2 md:grid-rows-[repeat(4,auto)_auto] md:gap-y-0"
      >
        {TELECOMMANDES.map(({ titre, repere, travail, codes }) => (
          <li
            key={titre}
            className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm md:row-span-4 md:grid md:grid-rows-subgrid"
          >
            <TroisAppuis codes={codes} />
            <h3 className="px-5 pt-5 text-lg font-semibold text-balance sm:px-6 sm:pt-6">
              {titre}
            </h3>
            <p className="px-5 pt-2 text-sm text-pretty text-muted-foreground sm:px-6">
              {repere}
            </p>
            <p className="mx-5 mt-4 border-t pt-4 pb-5 text-sm text-pretty sm:mx-6 sm:pb-6">
              <span className="font-medium">Reproduction&nbsp;:</span> {travail}
            </p>
          </li>
        ))}

        {/* Dès md, ses deux moitiés reprennent les colonnes de la liste : les
            textes s'alignent sur ceux des cartes du dessus. */}
        <li className="flex flex-col rounded-2xl border bg-card p-5 shadow-sm sm:p-6 md:col-span-2 md:mt-6 md:grid md:grid-cols-subgrid">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Nfc aria-hidden="true" className="size-5" />
              </span>
              <h3 className="text-lg font-semibold text-balance">
                {BADGE.titre}
              </h3>
            </div>
            <p className="mt-3 text-sm text-pretty text-muted-foreground">
              {BADGE.repere}
            </p>
          </div>
          <div className="mt-4 border-t pt-4 text-sm text-pretty md:mt-0 md:border-t-0 md:border-l md:pt-0 md:pl-6">
            <p>
              <span className="font-medium">Reproduction&nbsp;:</span>{" "}
              {BADGE.travail}
            </p>
            <p className="mt-2 text-muted-foreground">{BADGE.limite}</p>
          </div>
        </li>
      </ul>

      <p className="mt-8 flex max-w-3xl gap-3 text-sm text-pretty text-muted-foreground">
        <Phone
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        <span>
          Vous ne savez pas si votre télécommande est à code fixe ou
          tournant&nbsp;? Appelez&nbsp;le&nbsp;
          <a
            href={`tel:${telephone}`}
            className={cn(soulignement, "whitespace-nowrap tabular-nums")}
          >
            {telephoneAffiche}
          </a>{" "}
          avec sa marque et sa référence, souvent inscrites au dos ou à côté de
          la pile&nbsp;: nous vous dirons si nous pouvons la reproduire.
        </span>
      </p>
    </Bande>
  );
}

// Illustration : trois appuis, trois codes, identiques (code fixe) ou tous
// différents (code tournant). Masquée aux lecteurs d'écran, car le texte de la
// carte dit la même chose.
function TroisAppuis({ codes }: { codes: TypeTelecommande["codes"] }) {
  return (
    <div
      aria-hidden="true"
      className="flex justify-center gap-2 bg-muted px-5 py-6 sm:gap-3 sm:px-6 sm:py-7"
    >
      {codes.map((code, rang) => (
        <div key={rang} className="flex flex-col items-center gap-1.5">
          <span className="text-xs text-muted-foreground">
            Appui {rang + 1}
          </span>
          <span className="rounded-lg bg-card px-3 py-1.5 text-lg font-semibold tracking-wider text-primary tabular-nums shadow-sm">
            {code}
          </span>
        </div>
      ))}
    </div>
  );
}
