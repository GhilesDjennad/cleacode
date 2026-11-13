import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Les trois fonds de la page d'accueil. Les noms disent le rôle, pas la couleur :
// « page » est le gris du site, « carte » le blanc, « marque » le bleu Cleacode.
// Les classes sont écrites en entier : Tailwind ne repère que les noms complets,
// jamais un nom assemblé morceau par morceau (`bg-${fond}` ne fonctionnerait pas).
const fonds = {
  page: "bg-background",
  carte: "bg-card",
  marque: "bg-primary text-primary-foreground",
} as const;

type BandeProps = {
  // Deux bandes qui se suivent ne doivent jamais avoir le même fond.
  fond: keyof typeof fonds;
  // `id` du titre de la bande : il donne son nom à la section (aria-labelledby).
  titreId: string;
  // Cible d'un lien d'ancre, par exemple « services » pour le lien /#services.
  id?: string;
  // Mise en page du contenu (grille, colonnes…) : jamais le fond ni les marges.
  className?: string;
  children: ReactNode;
};

// Atterrissage d'un lien d'ancre. `scroll-padding-top` sur <html> (globals.css)
// pose le haut de la section juste sous l'en-tête collant ; ce retrait négatif
// la remonte de 1,5 rem (2,5 rem dès md) : une partie de sa marge intérieure
// passe sous l'en-tête et le titre reste proche de lui, comme avant.
const atterrissage = "-scroll-mt-6 md:-scroll-mt-10";

export function Bande({ fond, titreId, id, className, children }: BandeProps) {
  return (
    <section
      id={id}
      aria-labelledby={titreId}
      className={cn(fonds[fond], atterrissage)}
    >
      {/* Un seul conteneur pour toutes les bandes : même largeur et mêmes marges
          latérales que l'en-tête et le pied de page, donc des bords alignés. */}
      <div
        className={cn(
          "mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8",
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}
