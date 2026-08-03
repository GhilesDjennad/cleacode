"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { Telecommande } from "@/lib/types/telecommande";

export const columns: ColumnDef<Telecommande>[] = [
  {
    accessorKey: "marque",
    header: "Marque",
  },
  {
    accessorKey: "original",
    header: "Originale",
  },
  {
    accessorKey: "frequenceMhz",
    header: "Fréquence",
    cell: ({ row }) =>
      row.original.frequenceMhz != null
        ? `${row.original.frequenceMhz} MHz`
        : "—",
  },
  {
    accessorKey: "nombreBoutons",
    header: "Boutons",
    cell: ({ row }) => row.original.nombreBoutons ?? "—",
  },
  {
    accessorKey: "prix",
    header: "Prix",
    cell: ({ row }) => `${row.original.prix.toFixed(2)} €`,
  },
];
