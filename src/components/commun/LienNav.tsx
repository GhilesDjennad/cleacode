import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type LienNavProps = ComponentProps<typeof Link> & {
  // Vrai quand le lien mène à la page affichée : le lecteur d'écran annonce
  // « page courante » et le soulignement reste visible.
  actif?: boolean;
};

// Lien de navigation de l'en-tête et du pied de page : un soulignement se
// déploie au survol, au focus clavier et sur la page courante.
export function LienNav({
  actif = false,
  className,
  children,
  ...props
}: LienNavProps) {
  return (
    <Link
      aria-current={actif ? "page" : undefined}
      className={cn(
        // block + w-fit : un lien « en ligne » prendrait la hauteur de ligne du
        // parent (24 px au lieu de 20 px) et fausserait la zone cliquable.
        "group/lien relative block w-fit rounded-sm outline-offset-4 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-ring",
        // Zone cliquable : 10 px de plus en haut et en bas, soit 40 px pour une
        // ligne de 20 px, sans déplacer le texte. Les listes laissent 20 px entre
        // deux liens : les zones se touchent sans jamais se chevaucher.
        "after:absolute after:inset-x-0 after:-inset-y-2.5",
        className,
      )}
      {...props}
    >
      {children}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-current transition-transform duration-200 group-hover/lien:scale-x-100 group-focus-visible/lien:scale-x-100 group-aria-[current=page]/lien:scale-x-100 motion-reduce:transition-none"
      />
    </Link>
  );
}
