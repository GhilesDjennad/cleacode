import type { CSSProperties } from "react";
import { Lock } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { cn } from "@/lib/utils";

// Variables CSS passées par `style` (React ne les type pas d'office).
type VariablesCss = CSSProperties & Record<`--${string}`, string | number>;

type HeureLimite = {
  // Heure de la journée, de 0 à 24.
  heure: number;
  libelle: string;
};

// Expédition le jour même si la demande arrive avant ces heures. Prévu pour
// deux heures limites : la frise place la première à gauche de son repère et
// la seconde à droite du sien.
const HEURES_LIMITES: HeureLimite[] = [
  { heure: 12, libelle: "Décodage reçu" },
  { heure: 15, libelle: "Clé au numéro reçue" },
];

// La frise compte 24 colonnes, une par heure : l'heure h tombe sur la ligne
// de grille h + 1, et les repères suivent si une heure limite change.
const HEURES_JOURNEE = 24;

// Espace insécable entre le nombre et « h », comme le veut l'usage français.
const formaterHeure = (heure: number) => `${heure}\u00a0h`;

// Teintes des tranches de la journée : avant la première heure limite, tout
// part le jour même ; entre les deux, seule la seconde tient ; après, plus rien.
const TEINTES_TRANCHES = [
  "bg-primary",
  "bg-primary/40",
  "bg-muted-foreground/20",
];

function FriseJournee() {
  const bornes = [
    0,
    ...HEURES_LIMITES.map(({ heure }) => heure),
    HEURES_JOURNEE,
  ];
  const tranches = bornes
    .slice(1)
    .map((fin, i) => ({ debut: bornes[i] ?? 0, fin }));

  return (
    // Purement visuelle : les heures limites sont déjà dans la liste au-dessus.
    <div aria-hidden="true" className="hidden sm:block">
      <div className="grid h-2 grid-cols-24">
        {tranches.map(({ debut, fin }, i) => (
          <div
            key={debut}
            style={{ gridColumn: `${debut + 1} / ${fin + 1}`, gridRow: 1 }}
            className={cn(
              TEINTES_TRANCHES[i] ?? "bg-muted-foreground/20",
              i === 0 && "rounded-l-full",
              i === tranches.length - 1 && "rounded-r-full",
            )}
          />
        ))}
        {HEURES_LIMITES.map(({ heure }) => (
          <span
            key={heure}
            style={{ gridColumn: `${heure} / ${heure + 2}`, gridRow: 1 }}
            className="size-3.5 place-self-center rounded-full border-2 border-primary bg-card"
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{formaterHeure(0)}</span>
        <span>{formaterHeure(HEURES_JOURNEE)}</span>
      </div>
    </div>
  );
}

function PanneauJourMeme() {
  return (
    <div className="rounded-2xl bg-background p-5 sm:p-8">
      <h3 className="text-xl font-bold text-balance sm:text-2xl">
        Le jour même
      </h3>
      <p className="mt-2 text-pretty text-muted-foreground">
        Si votre demande nous parvient avant l&apos;heure limite&nbsp;:
      </p>

      <div className="mt-6 sm:mt-8">
        {/* Mobile : une ligne verticale et deux repères. Dès sm : les deux
            étiquettes se posent au-dessus de leur heure, sur la frise. */}
        <ol className="flex flex-col gap-5 border-l-2 border-primary/25 pl-5 sm:grid sm:grid-cols-24 sm:gap-0 sm:border-l-0 sm:pl-0">
          {HEURES_LIMITES.map(({ heure, libelle }, i) => {
            const aGauche = i === 0;
            const colonnes: VariablesCss = aGauche
              ? { "--colonnes": `1 / ${heure + 1}` }
              : { "--colonnes": `${heure + 1} / ${HEURES_JOURNEE + 1}` };
            return (
              <li
                key={heure}
                style={colonnes}
                className={cn(
                  "relative sm:col-(--colonnes) sm:row-start-1 sm:border-primary/30 sm:pb-4",
                  aGauche
                    ? "sm:border-r sm:pr-4 sm:text-right"
                    : "sm:border-l sm:pl-4",
                )}
              >
                {/* Repère de la ligne verticale, sur mobile */}
                <span
                  aria-hidden="true"
                  className="absolute top-3 -left-[calc(1.25rem+7px)] size-3 rounded-full border-2 border-primary bg-background sm:hidden"
                />
                {/* « Avant » à côté de l'heure sur mobile, au-dessus dès sm */}
                <span className="flex items-baseline gap-2 sm:block">
                  <span className="text-sm text-muted-foreground sm:block">
                    Avant
                  </span>
                  <span className="text-3xl font-bold tracking-tight text-primary tabular-nums sm:block">
                    {formaterHeure(heure)}
                  </span>
                </span>
                <span className="mt-1 block">{libelle}</span>
              </li>
            );
          })}
        </ol>
        <FriseJournee />
      </div>
    </div>
  );
}

function PanneauSoixanteDouzeHeures() {
  return (
    <div className="flex flex-col justify-center rounded-2xl bg-background p-5 sm:p-8">
      <h3 className="flex items-baseline gap-2 lg:block">
        <span className="text-sm text-muted-foreground lg:block">Sous</span>
        <span className="text-3xl font-bold tracking-tight text-primary tabular-nums lg:block lg:text-4xl">
          72&nbsp;heures
        </span>
      </h3>
      <p className="mt-2 text-pretty">
        Décodage de votre serrure, avec expédition.
      </p>
    </div>
  );
}

export function Engagements() {
  return (
    <Bande fond="carte" titreId="engagements-titre">
      <div className="max-w-2xl">
        <h2
          id="engagements-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Des délais clairs, respectés
        </h2>
        <p className="mt-3 text-balance text-muted-foreground sm:text-lg">
          Pour les commandes à distance, voici quand votre clé quitte
          l&apos;atelier.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:gap-6 md:mt-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <PanneauJourMeme />
        <PanneauSoixanteDouzeHeures />
      </div>

      <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground sm:text-base">
        <Lock aria-hidden="true" className="size-4 shrink-0 text-primary" />
        Paiement en ligne sécurisé par Stripe.
      </p>
    </Bande>
  );
}
