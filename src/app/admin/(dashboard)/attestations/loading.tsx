import { EnTeteAttestations } from "@/components/admin/attestations/EnTeteAttestations";
import { Skeleton } from "@/components/ui/skeleton";

// Même charpente que la page : le vrai titre, puis la recherche et les lignes
// en attente. Les lecteurs d'écran n'entendent que « Chargement des
// attestations… ».
export default function AdminAttestationsLoading() {
  return (
    <div className="@container/attestations flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement des attestations…
      </p>

      {/* La place du bouton « Ajouter une attestation », pour que le titre ne bouge pas */}
      <EnTeteAttestations action={<Skeleton className="h-9 w-52" />} />

      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 @xl/attestations:flex-row @xl/attestations:items-center @xl/attestations:justify-between">
          <Skeleton className="h-10 w-full @xl/attestations:max-w-sm" />
          <Skeleton className="h-4 w-28" />
        </div>

        <ul className="divide-y rounded-xl border bg-card shadow-xs">
          {Array.from({ length: 6 }, (_, index) => (
            <li
              key={index}
              className="flex flex-col gap-3 p-4 @2xl/attestations:flex-row @2xl/attestations:items-center @2xl/attestations:gap-6 @2xl/attestations:px-5"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <Skeleton className="size-10 shrink-0 rounded-lg" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-0.5">
                  <Skeleton className="h-4 w-56 max-w-full" />
                  <Skeleton className="h-3.5 w-44 max-w-full" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
              <div className="flex gap-2 pl-13 @2xl/attestations:pl-0">
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-8 w-24" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
