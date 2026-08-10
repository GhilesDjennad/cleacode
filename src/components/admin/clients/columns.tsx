"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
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
    id: "statut",
    header: "Statut",
    cell: ({ row }) =>
      row.original.actif ? (
        <Badge className="bg-primary text-primary-foreground hover:bg-primary">
          Actif
        </Badge>
      ) : (
        <Badge variant="destructive">Suspendu</Badge>
      ),
  },
];
