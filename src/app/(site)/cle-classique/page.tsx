import type { Metadata } from "next";
import Link from "next/link";
import { FormulaireDevis } from "@/components/devis/FormulaireDevis";

export const metadata: Metadata = {
  title: "Reproduction de clé classique sur photo - Cleacode",
  description:
    "Faites reproduire votre clé classique (non brevetée) sans vous déplacer : envoyez deux photos, recevez le devis par email et payez en ligne.",
};

type Etape = { titre: string; detail: string };

// Ce qui se passe après l'envoi : c'est ce que le visiteur veut savoir avant
// de laisser ses coordonnées.
const ETAPES: Etape[] = [
  {
    titre: "Envoyez deux photos de la clé",
    detail: "Une de face, une de côté, avec le formulaire de cette page.",
  },
  {
    titre: "Recevez le devis par email",
    detail:
      "Nous examinons vos photos et vous indiquons le prix. Le devis reste valable 15 jours.",
  },
  {
    titre: "Payez en ligne",
    detail:
      "Paiement sécurisé par Stripe, depuis le devis. Nous reproduisons ensuite votre clé.",
  },
];

const soulignement =
  "rounded-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Composant serveur : seul le formulaire est envoyé au navigateur comme
// composant client. Sur mobile, la présentation passe au-dessus du formulaire.
export default function CleClassiquePage() {
  return (
    <main
      id="contenu"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-16 lg:px-8"
    >
      <Presentation />
      <FormulaireDevis />
    </main>
  );
}

// Dès lg, la présentation reste visible pendant qu'on remplit le formulaire,
// juste sous le bloc collant (bannière + en-tête).
function Presentation() {
  return (
    <div className="lg:sticky lg:top-[calc(var(--hauteur-collant,7rem)+1.5rem)]">
      <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        Reproduction de clés classiques
      </h1>
      <p className="mt-4 text-lg text-pretty text-muted-foreground">
        Sans vous déplacer&nbsp;: envoyez deux photos de votre clé, nous vous
        répondons par email avec un devis.
      </p>

      <h2 className="mt-10 font-semibold">Comment ça se passe</h2>
      <ol role="list" className="mt-5 space-y-5">
        {ETAPES.map(({ titre, detail }, rang) => (
          <li key={titre} className="relative flex gap-4">
            {/* Trait vers la pastille suivante, avec 8 px d'air de chaque côté */}
            {rang < ETAPES.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-10 -bottom-3 left-4 w-px -translate-x-1/2 bg-border"
              />
            )}
            {/* Le numéro est déjà annoncé par la liste ordonnée */}
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary tabular-nums"
            >
              {rang + 1}
            </span>
            {/* pt-1 : la première ligne s'aligne sur le centre de la pastille */}
            <div className="pt-1">
              <p className="font-medium text-balance">{titre}</p>
              <p className="mt-1 text-sm text-pretty text-muted-foreground">
                {detail}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-10 border-t pt-6 text-sm text-pretty text-muted-foreground">
        Votre clé a une carte de propriété&nbsp;? Elle est brevetée&nbsp;:{" "}
        <Link href="/cles-brevetees" className={soulignement}>
          passez par la reproduction de clés brevetées
        </Link>
        .
      </p>
    </div>
  );
}
