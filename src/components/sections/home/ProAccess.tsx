import { Lock } from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import { cn } from "@/lib/utils";

// Il n'y a pas de page « contact » : la section « Nous contacter » est sur
// l'accueil, c'est aussi la cible du lien « Contact » de l'en-tête.
const HREF_CONTACT = "/#contact";

// Sur le fond bleu, l'anneau de focus par défaut (bleu) serait presque
// invisible : on le passe en blanc.
const anneauBlanc =
  "focus-visible:border-primary-foreground focus-visible:ring-primary-foreground";

// La variante « outline » du site est un bouton blanc : sur le fond bleu, on la
// redessine en simple contour.
const contourSurBleu =
  "border-primary-foreground/50 bg-transparent text-primary-foreground shadow-none hover:bg-primary-foreground/10 hover:text-primary-foreground";

export function ProAccess() {
  return (
    <section
      aria-labelledby="acces-pro-titre"
      className="bg-primary text-primary-foreground"
    >
      <div className="mx-auto grid max-w-6xl gap-3 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-baseline lg:gap-x-16 lg:px-8">
        <h2
          id="acces-pro-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Vous êtes un professionnel&nbsp;?
        </h2>
        <div>
          <p className="max-w-2xl text-balance text-primary-foreground/90 sm:text-lg">
            Cleacode intervient en toute transparence avec ses partenaires
            professionnels. Contactez-nous au préalable pour obtenir votre
            accès.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <LienBouton
              href={HREF_CONTACT}
              variant="secondary"
              size="lg"
              className={anneauBlanc}
            >
              Demander un accès
            </LienBouton>
            <LienBouton
              href="/acces-pro/login"
              variant="outline"
              size="lg"
              className={cn(anneauBlanc, contourSurBleu)}
            >
              <Lock aria-hidden="true" data-icon="inline-start" />
              Accéder à l&apos;espace pro
            </LienBouton>
          </div>
        </div>
      </div>
    </section>
  );
}
