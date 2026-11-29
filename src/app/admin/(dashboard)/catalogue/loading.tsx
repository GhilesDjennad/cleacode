import { EnTeteCatalogue } from "@/components/admin/catalogue/EnTeteCatalogue";
import { Skeleton } from "@/components/ui/skeleton";

// Même charpente que la page : le vrai titre, puis les filtres et la liste en
// attente. Les lecteurs d'écran n'entendent que « Chargement du catalogue… ».
export default function AdminCatalogueLoading() {
  return (
    <div className="@container/catalogue flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement du catalogue…
      </p>

      {/* La place du bouton « Ajouter une clé », pour que le titre ne bouge pas */}
      <EnTeteCatalogue action={<Skeleton className="h-9 w-36 shrink-0" />} />

      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 @3xl/catalogue:flex-row @3xl/catalogue:items-center">
            <Skeleton className="h-10 w-full @3xl/catalogue:max-w-sm" />
            <div className="flex gap-3">
              <Skeleton className="h-10 flex-1 @3xl/catalogue:w-56 @3xl/catalogue:flex-none" />
              <Skeleton className="h-10 w-64" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-8 w-32 rounded-full" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>

        {/* Large : le tableau */}
        <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @4xl/catalogue:block">
          <div className="flex h-10 items-center border-b bg-muted px-4">
            <Skeleton className="h-3 w-10 bg-foreground/10" />
          </div>
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 border-b px-4 py-3 last:border-0"
            >
              <Skeleton className="size-10 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3.5 w-20" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
              <div className="flex w-1/4 gap-1.5">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-14" />
              </div>
              <Skeleton className="ml-auto h-4 w-20" />
            </div>
          ))}
        </div>

        {/* Étroit : les cartes */}
        <ul className="flex flex-col gap-3 @4xl/catalogue:hidden">
          {Array.from({ length: 6 }, (_, index) => (
            <li
              key={index}
              className="flex gap-3 rounded-xl border bg-card p-3 shadow-xs"
            >
              <Skeleton className="size-14 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex justify-between gap-3">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-3.5 w-20" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-6 w-16" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
