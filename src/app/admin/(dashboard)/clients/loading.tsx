import { EnTeteClients } from "@/components/admin/clients/EnTeteClients";
import { Skeleton } from "@/components/ui/skeleton";

// Même charpente que la page : le vrai titre, puis les filtres et la liste en
// attente. Les lecteurs d'écran n'entendent que « Chargement des clients… ».
export default function AdminClientsLoading() {
  return (
    <div className="@container/clients flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement des clients…
      </p>

      {/* La place des boutons, pour que le titre ne bouge pas */}
      <EnTeteClients
        action={
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-40" />
          </div>
        }
      />

      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 @3xl/clients:flex-row @3xl/clients:items-center">
            <Skeleton className="h-10 w-full @3xl/clients:max-w-sm" />
            <div className="grid gap-3 @lg/clients:grid-cols-[minmax(0,1fr)_auto] @3xl/clients:flex">
              <Skeleton className="h-10 @3xl/clients:w-72" />
              <Skeleton className="h-10 @lg/clients:w-60" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-8 w-36 rounded-full" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>

        {/* Large : le tableau */}
        <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @4xl/clients:block">
          <div className="flex h-10 items-center border-b bg-muted px-4">
            <Skeleton className="h-3 w-12 bg-foreground/10" />
          </div>
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-6 border-b px-4 py-3 last:border-0"
            >
              <div className="flex w-[36%] flex-col gap-1.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3.5 w-20" />
              </div>
              <div className="flex w-[30%] flex-col gap-1.5">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3.5 w-28" />
              </div>
              <Skeleton className="h-4 w-32" />
              <Skeleton className="ml-auto h-4 w-20" />
            </div>
          ))}
        </div>

        {/* Étroit : les cartes */}
        <ul className="flex flex-col gap-3 @4xl/clients:hidden">
          {Array.from({ length: 6 }, (_, index) => (
            <li
              key={index}
              className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-xs"
            >
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="mt-1 h-4 w-52" />
              <Skeleton className="h-4 w-32" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
