"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { Badge } from "@/lib/types/badge";

export const columns: ColumnDef<Badge>[] = [
  {
    accessorKey: "marque",
    header: "Marque",
  },
  {
    accessorKey: "popularite",
    header: "Popularité",
    cell: ({ row }) => row.original.popularite || "—",
  },
  {
    accessorKey: "frequence",
    header: "Fréquence",
    cell: ({ row }) => row.original.frequence || "—",
  },
  {
    accessorKey: "couleur",
    header: "Couleur",
    cell: ({ row }) => row.original.couleur || "—",
  },
  {
    accessorKey: "prix",
    header: "Prix",
    cell: ({ row }) => `${row.original.prix.toFixed(2)} €`,
  },
];
