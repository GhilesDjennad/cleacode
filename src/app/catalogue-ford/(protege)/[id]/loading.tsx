import type { ReactNode } from "react";
import { ArrowLeft, ReceiptText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  classesCarteCommande,
  classesColonneInfos,
  classesColonnePhoto,
  classesGrilleFiche,
  classesPageFiche,
} from "@/components/ford/GabaritFord";

// Les libellés ne dépendent pas de la clé : ils s'affichent tout de suite, aux
// places qu'ils auront dans la fiche
export default function FicheCleFordLoading() {
  return (
    <main id="contenu" aria-busy="true" className={classesPageFiche}>
      <h1 className="sr-only">Clé du catalogue FORD</h1>
      <p role="status" className="sr-only">
        Chargement de la clé…
      </p>

      <div aria-hidden="true">
        <p className="flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <ArrowLeft className="size-4" />
          Retour au catalogue
        </p>

        <div className={classesGrilleFiche}>
          <div className={classesColonneInfos}>
            <div className="flex h-9 items-center sm:h-10">
              <Skeleton className="h-7 w-3/4 sm:h-8" />
            </div>

            <div className="divide-y border-y">
              <InfoFantome libelle="Référence Cleacode">
                <Skeleton className="h-4 w-20" />
              </InfoFantome>
              <InfoFantome libelle="Références Ford">
                <div className="flex gap-1.5">
                  <Skeleton className="h-6 w-18 rounded-md" />
                  <Skeleton className="h-6 w-16 rounded-md" />
                </div>
              </InfoFantome>
            </div>

            <div className={classesCarteCommande}>
              <div className="flex h-9 items-center">
                <Skeleton className="h-8 w-24" />
              </div>
              <div className="mt-5 flex items-end justify-between gap-x-6">
                <div>
                  <p className="text-sm font-medium">Quantité</p>
                  <Skeleton className="mt-2 h-12 w-38 rounded-lg" />
                </div>
                <Skeleton className="mb-3.5 h-4 w-20" />
              </div>
              <Skeleton className="mt-5 h-12 w-full" />
            </div>

            <p className="flex items-start gap-2 text-sm text-pretty text-muted-foreground">
              <ReceiptText className="mt-0.5 size-4 shrink-0 text-primary" />
              Pas de paiement en ligne : vos commandes du mois sont réunies sur
              une seule facture.
            </p>
          </div>

          <div className={classesColonnePhoto}>
            <Skeleton className="h-14 rounded-2xl md:aspect-square md:h-auto" />
          </div>
        </div>
      </div>
    </main>
  );
}

function InfoFantome({
  libelle,
  children,
}: {
  libelle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
      <p className="text-sm text-muted-foreground sm:pt-0.5">{libelle}</p>
      <div className="flex min-h-6 items-center">{children}</div>
    </div>
  );
}
