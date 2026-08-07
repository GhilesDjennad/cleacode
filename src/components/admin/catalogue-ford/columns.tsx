"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { CleFord } from "@/lib/types/cle-ford";

const MAX_REFS_AFFICHEES = 3;

export const columns: ColumnDef<CleFord>[] = [
  {
    accessorKey: "referenceCleacode",
    header: "Réf. Cleacode",
  },
  {
    id: "titre",
    header: "Titre",
    cell: ({ row }) => row.original.titre || "—",
  },
  {
    id: "referencesFord",
    header: "Références Ford",
    cell: ({ row }) => {
      const refs = row.original.referencesFord;
      const refsAffichees = refs.slice(0, MAX_REFS_AFFICHEES);
      const refsRestantes = refs.length - refsAffichees.length;

      return (
        <div className="flex flex-wrap gap-1">
          {refsAffichees.map((ref) => (
            <Badge key={ref} variant="secondary" className="text-[10px]">
              {ref}
            </Badge>
          ))}
          {refsRestantes > 0 && (
            <Badge variant="outline" className="text-[10px]">
              +{refsRestantes}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "prix",
    header: "Prix",
    cell: ({ row }) => `${row.original.prix.toFixed(2)} €`,
  },
];
