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

export function Bande({ fond, titreId, id, className, children }: BandeProps) {
  return (
    <section
      id={id}
      aria-labelledby={titreId}
      // scroll-mt : l'en-tête collant mesure 65 px sur mobile et environ 115 px
      // dès md. On le compense (moins le padding du haut de la bande) pour que le
      // titre reste visible quand on arrive par un lien d'ancre. Ce décalage ne
      // sert que si la bande est une cible d'ancre, donc seulement avec un `id`.
      className={cn(fonds[fond], id && "scroll-mt-10 md:scroll-mt-18")}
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
