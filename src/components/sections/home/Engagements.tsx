import { ShieldCheck } from "lucide-react";

type Delai = {
  repere: string;
  valeur: string;
  texte: string;
};

// Du plus rapide au plus lent. Le repère (« Avant », « Sous ») et l'heure sont
// ce que l'œil lit en premier ; la phrase dit à quoi la promesse s'applique.
const delais: Delai[] = [
  {
    repere: "Avant",
    valeur: "12h",
    texte: "Décodage reçu, expédié le jour même.",
  },
  {
    repere: "Avant",
    valeur: "15h",
    texte: "Clé au numéro reçue, expédiée le jour même.",
  },
  {
    repere: "Sous",
    valeur: "72h",
    texte: "Décodage de votre serrure, avec expédition.",
  },
];

export function Engagements() {
  return (
    <section aria-labelledby="engagements-titre" className="bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16 lg:px-8">
        <h2
          id="engagements-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Des délais clairs, respectés
        </h2>
        <div>
          <dl className="divide-y border-y">
            {delais.map(({ repere, valeur, texte }) => (
              <div
                key={`${repere}-${valeur}`}
                className="grid gap-x-6 gap-y-1 py-5 sm:grid-cols-[10rem_1fr] sm:items-baseline"
              >
                <dt className="flex items-baseline gap-2">
                  <span className="w-14 font-medium text-muted-foreground sm:text-lg">
                    {repere}
                  </span>{" "}
                  <span className="text-4xl font-bold tracking-tight text-primary tabular-nums sm:text-5xl">
                    {valeur}
                  </span>
                </dt>
                <dd className="text-balance sm:text-lg">{texte}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground sm:text-base">
            <ShieldCheck
              aria-hidden="true"
              className="size-5 shrink-0 text-primary"
            />
            Paiement 100&nbsp;% sécurisé, en toute confiance.
          </p>
        </div>
      </div>
    </section>
  );
}
