import Link from "next/link";
import { KeyRound } from "lucide-react";
import { ImageAvecWatermark } from "@/components/catalogue/ImageAvecWatermark";
import { IndicateurOuverture } from "@/components/commun/IndicateurOuverture";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
import { getPrixEffectif } from "@/lib/catalogue/prix";
import type { CleBrevetee } from "@/lib/types/catalogue";

type KeyCardProps = {
  cle: CleBrevetee;
};

// Toute la carte est un lien vers la fiche de la clé. Le survol ne fait que
// souligner le cadre : rien ne saute dans la grille.
export function KeyCard({ cle }: KeyCardProps) {
  const urlImage = getUrlPhotoCleBrevetee(cle.image);
  const prix = getPrixEffectif(cle);
  const prixPro = cle.prixPro !== undefined;

  return (
    <Link
      href={`/cles-brevetees/catalogue/${encodeURIComponent(cle.reference)}`}
      // scroll-mt : une carte qui reçoit le focus ne se cache pas sous l'en-tête collant
      className="group flex h-full scroll-mt-[calc(var(--hauteur-collant,7rem)+1rem)] scroll-mb-6 flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-[border-color,box-shadow] duration-200 outline-none hover:border-primary/40 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative aspect-square overflow-hidden border-b bg-muted">
        {urlImage ? (
          // alt vide : le nom de la clé est déjà lu dans le titre du même lien
          <ImageAvecWatermark
            src={urlImage}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
          />
        ) : (
          // Visuel seulement : lu dans le nom du lien, il serait répété sur chaque carte
          <div
            aria-hidden="true"
            className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center"
          >
            <KeyRound className="size-8 text-muted-foreground/50" />
            <p className="text-xs text-pretty text-muted-foreground">
              Photo non publiée pour cette marque
            </p>
          </div>
        )}
        <IndicateurOuverture className="absolute top-3 right-3 z-20 size-8 rounded-full bg-card p-1.5 text-primary shadow-sm" />
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="text-sm leading-snug font-semibold text-pretty">
          {cle.marquePrincipale} {cle.modele}
        </h3>
        {cle.marqueAlternative && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {cle.marqueAlternative}
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 pt-3">
          <p className="text-lg font-bold text-primary tabular-nums">
            {formaterPrix(prix)}{" "}
            {prixPro && (
              <span className="ml-1.5 text-xs font-medium text-muted-foreground">
                prix pro
              </span>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            Réf.&nbsp;{cle.reference}
          </p>
        </div>
      </div>
    </Link>
  );
}
