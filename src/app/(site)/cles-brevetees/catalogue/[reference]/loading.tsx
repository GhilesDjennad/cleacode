import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  classesCarteCommande,
  classesColonnePhoto,
  classesGrilleFiche,
  classesPageFiche,
} from "@/components/catalogue/GabaritFiche";

// Une barre centrée dans une ligne de texte : même hauteur que la vraie ligne.
function Ligne({ hauteur, barre }: { hauteur: string; barre: string }) {
  return (
    <div className={cn("flex items-center", hauteur)}>
      <Skeleton className={barre} />
    </div>
  );
}

// Même gabarit que la fiche (GabaritFiche) : retour, photo, titre, prix,
// repères, puis la carte de commande.
export default function FicheCleLoading() {
  return (
    <main id="contenu" aria-busy="true" className={classesPageFiche}>
      <p role="status" className="sr-only">
        Chargement de la fiche de la clé…
      </p>

      <Ligne hauteur="h-5" barre="h-3.5 w-48" />

      <div aria-hidden="true" className={classesGrilleFiche}>
        <div className={classesColonnePhoto}>
          <Skeleton className="aspect-square w-full rounded-2xl" />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <div>
            {/* Titre : lignes de 36 px, puis 40 px dès sm */}
            <Ligne hauteur="h-9 sm:h-10" barre="h-7 w-3/4 sm:h-8" />
            {/* Prix (36 px) */}
            <Ligne hauteur="mt-4 h-9" barre="h-7 w-28" />
          </div>

          <div className="divide-y border-y">
            {["w-24", "w-40", "w-56"].map((largeur) => (
              <div
                key={largeur}
                className="grid gap-0.5 py-3 sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)] sm:gap-4"
              >
                <Ligne hauteur="h-5" barre="h-3 w-20" />
                <Ligne hauteur="h-6" barre={cn("h-3.5", largeur)} />
              </div>
            ))}
          </div>

          <div className={classesCarteCommande}>
            <Ligne hauteur="h-7" barre="h-5 w-52" />
            <div className="mt-6 flex flex-col gap-3">
              <Ligne hauteur="h-6" barre="h-4 w-44" />
              <Skeleton className="h-11 w-full max-w-xs rounded-lg" />
            </div>
            <Skeleton className="mt-8 h-24 w-full rounded-xl" />
            <Skeleton className="mt-8 hidden h-12 w-full md:block" />
          </div>
        </div>
      </div>
    </main>
  );
}
