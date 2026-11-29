import { EnTeteCommandesFord } from "@/components/admin/commandes-ford/EnTeteCommandesFord";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Les colonnes du tableau de la page : Client, Date, Articles, Montant, Facturation
const COLONNES =
  "grid grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)_8rem_9rem_2.5rem] items-center";

// Même charpente que la page : le vrai titre, les filtres, puis les commandes
// d'un mois. Les lecteurs d'écran n'entendent que « Chargement des commandes… ».
export default function AdminCommandesFordLoading() {
  return (
    <div className="@container/commandes flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement des commandes…
      </p>

      {/* La place du bouton Actualiser, pour que le titre ne bouge pas */}
      <EnTeteCommandesFord
        action={<Skeleton className="h-10 w-29 shrink-0" />}
      />

      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 @3xl/commandes:flex-row">
            <Skeleton className="h-10 w-full @3xl/commandes:max-w-sm" />
            <div className="grid gap-3 @lg/commandes:grid-cols-[minmax(0,1fr)_auto] @3xl/commandes:flex">
              <Skeleton className="h-10 w-full @3xl/commandes:w-80" />
              <Skeleton className="h-10 w-full @lg/commandes:w-52" />
            </div>
          </div>
          <div className="flex min-h-8 items-center">
            <Skeleton className="h-4 w-56" />
          </div>
        </div>

        {/* Large : le tableau */}
        <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @4xl/commandes:block">
          <div className="flex h-10 items-center border-b bg-muted px-4">
            <Skeleton className="h-3 w-12 bg-foreground/10" />
          </div>
          {[4, 3].map((lignes, groupe) => (
            <div key={groupe}>
              <div className={cn(COLONNES, "border-b bg-muted/40 py-2.5 pl-4")}>
                <Skeleton className="col-span-3 h-4 w-48" />
                <Skeleton className="mr-3 ml-auto h-4 w-20" />
                <Skeleton className="mx-3 h-3.5 w-24" />
              </div>
              {Array.from({ length: lignes }, (_, index) => (
                <div
                  key={index}
                  className={cn(COLONNES, "border-b py-3 pl-4 last:border-0")}
                >
                  <div className="flex flex-col gap-1.5 pr-3">
                    <Skeleton className="h-4 w-44 max-w-full" />
                    <Skeleton className="h-3.5 w-16" />
                  </div>
                  <div className="flex flex-col gap-1.5 px-3">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-3.5 w-10" />
                  </div>
                  <div className="flex flex-col gap-1.5 px-3">
                    <Skeleton className="h-4 w-36 max-w-full" />
                    <Skeleton className="h-3.5 w-12" />
                  </div>
                  <Skeleton className="mr-3 ml-auto h-4 w-16" />
                  <Skeleton className="mx-3 h-5 w-22 rounded-full" />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Étroit : les cartes */}
        <div className="flex flex-col gap-3 @4xl/commandes:hidden">
          <div className="flex justify-between gap-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-36" />
          </div>
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-44 max-w-full" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t pt-3">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-5 w-22 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
