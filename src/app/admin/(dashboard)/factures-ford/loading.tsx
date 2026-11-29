import { EnTeteFactures } from "@/components/admin/factures-ford/EnTeteFactures";
import { Skeleton } from "@/components/ui/skeleton";

// Même charpente que la page : le vrai titre, puis les mois à facturer et les
// factures en attente. Les lecteurs d'écran n'entendent que « Chargement des
// factures… ».
export default function AdminFacturesFordLoading() {
  return (
    <div className="@container/factures flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement des factures…
      </p>

      {/* La place du bouton Actualiser, pour que le titre ne bouge pas */}
      <EnTeteFactures action={<Skeleton className="h-10 w-29 shrink-0" />} />

      <div aria-hidden="true" className="flex flex-col gap-6">
        {/* À facturer */}
        <div className="rounded-xl border bg-card shadow-xs">
          <div className="flex flex-col gap-2 border-b px-4 py-3 sm:px-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3.5 w-72 max-w-full" />
          </div>
          {[0, 1].map((index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 border-b px-4 py-3 last:border-0 sm:px-5"
            >
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3.5 w-44" />
              </div>
              <Skeleton className="hidden h-9 w-52 sm:block" />
            </div>
          ))}
        </div>

        {/* Les factures */}
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-24" />
          <div className="flex flex-col gap-3 @lg/factures:flex-row">
            <Skeleton className="h-10 w-full @lg/factures:w-80" />
            <Skeleton className="h-10 w-full @lg/factures:w-52" />
          </div>

          {/* Large : le tableau */}
          <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @3xl/factures:block">
            <div className="flex h-10 items-center border-b bg-muted px-4">
              <Skeleton className="h-3 w-12 bg-foreground/10" />
            </div>
            {[3, 4].map((lignes, groupe) => (
              <div key={groupe}>
                <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="mr-10 h-4 w-24" />
                </div>
                {Array.from({ length: lignes }, (_, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-6 border-b px-4 py-3"
                  >
                    <div className="flex flex-1 flex-col gap-1.5">
                      <Skeleton className="h-4 w-52" />
                      <Skeleton className="h-3.5 w-20" />
                    </div>
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="mr-10 h-4 w-24" />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Étroit : les cartes */}
          <div className="flex flex-col gap-3 @3xl/factures:hidden">
            <div className="flex justify-between gap-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-36" />
            </div>
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs"
              >
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
