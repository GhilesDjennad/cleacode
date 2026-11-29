import { Phone } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { LienBouton } from "@/components/commun/LienBouton";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

type Etape = { titre: string; detail: string };

// La commande telle qu'elle se passe sur le site, dans l'ordre. Le délai va avec
// le paiement : c'est à ce moment que le visiteur se demande quand il sera livré.
const ETAPES: Etape[] = [
  {
    titre: "Choisissez votre clé",
    detail: "Dans le catalogue, avec son prix.",
  },
  {
    titre: "Joignez vos justificatifs",
    detail:
      "Sur la fiche de la clé : sa carte de propriété, ou le dossier alternatif.",
  },
  {
    titre: "Payez en ligne",
    detail:
      "Paiement sécurisé par Stripe. Clé au numéro reçue avant 15 h : expédiée le jour même.",
  },
];

// Anneau blanc décalé sur le bleu : visible autour du bouton clair comme sur le fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// Liens dans le texte, sur le bleu : soulignement discret, contour blanc au clavier.
const lienSurBleu =
  "rounded-sm font-semibold text-primary-foreground underline decoration-primary-foreground/40 underline-offset-4 transition-colors hover:decoration-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";

// Composant serveur : aucun JavaScript.
// Ordre du code = ordre de lecture sur mobile : le titre, les étapes, puis le
// bouton. Dès lg, la grille range le titre et le bouton à gauche, les étapes à droite.
export function CtaClesBrevetees() {
  return (
    <Bande
      fond="marque"
      titreId="commande-titre"
      className="grid gap-8 sm:gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-x-16 lg:gap-y-8"
    >
      <div className="lg:self-end">
        <h2
          id="commande-titre"
          className="text-3xl font-bold tracking-tight text-balance sm:text-4xl"
        >
          Commandez votre double en ligne
        </h2>
        <p className="mt-4 max-w-xl text-lg text-pretty text-primary-foreground/85">
          Depuis chez vous, en trois étapes.
        </p>
      </div>

      <EtapesCommande />

      <div className="flex flex-col items-start gap-5 lg:col-start-1 lg:self-start">
        <LienBouton
          href="/cles-brevetees/catalogue"
          variant="secondary"
          size="lg"
          className={cn(
            "h-12 w-full px-6 text-base sm:w-auto",
            focusSurBleu,
            pression,
          )}
        >
          Voir le catalogue
        </LienBouton>
        <p className="flex gap-2 text-pretty text-primary-foreground/75">
          <Phone aria-hidden="true" className="mt-1 size-4 shrink-0" />
          <span>
            Une question avant de commander&nbsp;? Appelez&nbsp;le&nbsp;
            <a
              href={`tel:${telephone}`}
              className={cn("whitespace-nowrap tabular-nums", lienSurBleu)}
            >
              {telephoneAffiche}
            </a>
            .
          </span>
        </p>
      </div>
    </Bande>
  );
}

function EtapesCommande() {
  return (
    <ol
      role="list"
      aria-label="Étapes de la commande"
      className="space-y-6 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-5 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
    >
      {ETAPES.map(({ titre, detail }, i) => (
        <li key={titre} className="relative flex gap-4">
          {/* Trait vers la pastille suivante, avec 8 px d'air de chaque côté */}
          {i < ETAPES.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute top-10 -bottom-4 left-4 w-px -translate-x-1/2 bg-primary-foreground/25"
            />
          )}
          {/* Le numéro est déjà annoncé par la liste ordonnée */}
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary-foreground/40 text-sm font-semibold tabular-nums"
          >
            {i + 1}
          </span>
          <div className="pt-1">
            <p className="font-semibold text-balance">{titre}</p>
            <p className="mt-1 text-pretty text-primary-foreground/75">
              {detail}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
