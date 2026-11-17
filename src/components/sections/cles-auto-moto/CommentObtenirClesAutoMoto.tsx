import {
  Car,
  IdCard,
  Info,
  KeyRound,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

// La section « Nous contacter » de l'accueil porte la carte, l'adresse et les
// horaires : c'est la même cible que le lien « Contact » de l'en-tête.
const HREF_CONTACT = "/#contact";

// Sur le fond bleu, l'anneau de focus par défaut (bleu) serait presque
// invisible : on le passe en blanc.
const anneauBlanc =
  "focus-visible:border-primary-foreground focus-visible:ring-primary-foreground";

// La variante « outline » du site est un bouton blanc : sur le fond bleu, on la
// redessine en simple contour.
const contourSurBleu =
  "border-primary-foreground/50 bg-transparent text-primary-foreground shadow-none hover:bg-primary-foreground/10 hover:text-primary-foreground";

const elementsAApporter = [
  { icone: Car, label: "Votre véhicule" },
  { icone: IdCard, label: "La carte grise" },
  { icone: KeyRound, label: "Toutes les clés du véhicule en état de marche" },
];

export function CommentObtenirClesAutoMoto() {
  return (
    <section
      id="comment-obtenir"
      aria-labelledby="comment-obtenir-titre"
      className="bg-primary text-primary-foreground"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12 lg:gap-16 lg:px-8 lg:py-24">
        <div className="flex flex-col items-start gap-5">
          <h2
            id="comment-obtenir-titre"
            className="text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl"
          >
            Comment obtenir votre clé
          </h2>
          <p className="max-w-prose text-lg text-pretty text-primary-foreground/90">
            Rendez-vous directement en boutique avec ces éléments pour un devis
            et une reproduction rapide.
          </p>

          {/* Place réservée : la puce n'existe que côté navigateur, sans ça
              la suite descendrait au moment où elle apparaît. */}
          <div className="min-h-6">
            <StatutOuverture />
          </div>

          <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <LienBouton
              href={HREF_CONTACT}
              variant="secondary"
              size="lg"
              className={cn(
                anneauBlanc,
                "h-14 cursor-pointer gap-2 px-10 text-lg motion-safe:hover:scale-105 motion-safe:active:scale-[0.97]",
              )}
            >
              <Navigation aria-hidden="true" className="size-5" />
              Voir le plan d&apos;accès
            </LienBouton>
            {/* Mobile seulement : un lien tel: ne sert à rien sur ordinateur */}
            <LienBouton
              href={`tel:${CONTACT_BOUTIQUE.telephone}`}
              variant="outline"
              size="lg"
              className={cn(
                anneauBlanc,
                contourSurBleu,
                "h-14 cursor-pointer gap-2 px-8 text-lg motion-safe:active:scale-[0.97] md:hidden",
              )}
            >
              <Phone aria-hidden="true" className="size-5" />
              Appeler la boutique
            </LienBouton>
          </div>

          <address className="flex items-start gap-2 text-sm text-primary-foreground/90 not-italic">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {CONTACT_BOUTIQUE.adresse}
          </address>
        </div>

        <div className="rounded-2xl bg-card p-6 text-card-foreground shadow-xl sm:p-8">
          <h3 className="text-lg font-semibold">Ce qu&apos;il faut apporter</h3>
          <ul role="list" className="mt-2 flex flex-col divide-y">
            {elementsAApporter.map(({ icone: Icone, label }) => (
              <li key={label} className="flex items-center gap-4 py-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icone className="size-5" aria-hidden="true" />
                </span>
                <span className="font-medium">{label}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-start gap-3 border-t pt-5">
            <Info
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <p className="text-sm text-pretty text-muted-foreground">
              Les véhicules modernes utilisent des clés équipées de puces
              électroniques anti-démarrage. Cleacode dispose du matériel et de
              l&apos;expertise nécessaires pour reproduire et programmer ces
              clés, y compris sur les modèles les plus récents.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
