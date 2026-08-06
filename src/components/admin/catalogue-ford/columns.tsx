"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { CleFord } from "@/lib/types/cle-ford";

export const columns: ColumnDef<CleFord>[] = [
  {
    accessorKey: "referenceCleacode",
    header: "Réf. Cleacode",
  },
  {
    id: "referencesFord",
    header: "Références Ford",
    cell: ({ row }) => row.original.referencesFord.join(", "),
  },
  {
    accessorKey: "prix",
    header: "Prix",
    cell: ({ row }) => `${row.original.prix.toFixed(2)} €`,
  },
];
