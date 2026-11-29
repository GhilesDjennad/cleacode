import { EnTeteCommandes } from "@/components/admin/commandes/EnTeteCommandes";
import { EnTeteTableau } from "@/components/admin/commandes/ListeCommandes";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Même charpente que la page : le vrai titre et les vrais en-têtes de
// colonnes, des formes grises pour ce qui vient de la base. Les lecteurs
// d'écran n'entendent que « Chargement des commandes… ».
export default function AdminCommandesLoading() {
  return (
    <div className="@container/commandes flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement des commandes…
      </p>

      {/* La place du bouton Actualiser, pour que le titre ne bouge pas */}
      <EnTeteCommandes action={<Skeleton className="h-10 w-29 shrink-0" />} />

      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="-mx-4 overflow-hidden px-4 sm:mx-0 sm:px-0">
            <div className="flex h-11 min-w-max items-center gap-6 border-b px-3">
              {["w-24", "w-16", "w-28", "w-24", "w-16"].map(
                (largeur, index) => (
                  <Skeleton key={index} className={cn("h-4", largeur)} />
                ),
              )}
            </div>
          </div>
          <div className="flex flex-col gap-3 @3xl/commandes:flex-row @3xl/commandes:items-center @3xl/commandes:justify-between">
            <Skeleton className="h-10 w-full @3xl/commandes:max-w-sm" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>

        {/* Cartes */}
        <ul className="flex flex-col gap-3 @4xl/commandes:hidden">
          {Array.from({ length: 5 }, (_, index) => (
            <li key={index} className="rounded-xl border bg-card p-4 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="mt-2 h-4 w-52" />
              <div className="mt-4 flex items-end justify-between gap-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>
            </li>
          ))}
        </ul>

        {/* Tableau : mêmes colonnes que la liste */}
        <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @4xl/commandes:block">
          <table className="w-full table-fixed text-sm">
            <EnTeteTableau />
            <tbody>
              {Array.from({ length: 8 }, (_, index) => (
                <tr key={index} className="border-b align-top last:border-0">
                  <td className="py-3 pr-3 pl-4">
                    <Skeleton className="my-0.5 h-4 w-3/4" />
                    <Skeleton className="my-0.5 h-4 w-full" />
                  </td>
                  <td className="px-3 py-3">
                    <Skeleton className="my-0.5 h-4 w-3/4" />
                  </td>
                  <td className="px-3 py-3">
                    <Skeleton className="my-0.5 h-4 w-24" />
                  </td>
                  <td className="px-3 py-3">
                    <Skeleton className="my-0.5 ml-auto h-4 w-16" />
                  </td>
                  <td className="px-3 py-3">
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </td>
                  <td />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
