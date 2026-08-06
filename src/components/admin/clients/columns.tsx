"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { Client } from "@/lib/types/client";

export const columns: ColumnDef<Client>[] = [
  {
    accessorKey: "numeroClient",
    header: "N° client",
  },
  {
    accessorKey: "nomSociete",
    header: "Société",
    cell: ({ row }) => row.original.nomSociete || "—",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "createdAt",
    header: "Créé le",
    cell: ({ row }) =>
      new Date(row.original.createdAt).toLocaleDateString("fr-FR"),
  },
];
