"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { Commande } from "@/lib/types/commande";

const statutConfig: Record<
  Commande["statut"],
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  en_attente: { label: "En attente", variant: "secondary" },
  payee: { label: "Payée", variant: "default" },
  prete: { label: "Prête", variant: "outline" },
  remboursee: { label: "Remboursée", variant: "destructive" },
};

export const columns: ColumnDef<Commande>[] = [
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) =>
      new Date(row.original.createdAt).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
  },
  {
    id: "client",
    header: "Client",
    cell: ({ row }) => `${row.original.prenom} ${row.original.nom}`,
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    id: "articles",
    header: "Articles",
    cell: ({ row }) => `${row.original.lignes.length} article(s)`,
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ row }) => {
      const { total, montantRembourse } = row.original;

      if (montantRembourse <= 0) {
        return `${total.toFixed(2)} €`;
      }

      return (
        <div>
          <div>{(total - montantRembourse).toFixed(2)} €</div>
          <div className="text-xs text-muted-foreground">
            sur {total.toFixed(2)} €
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "statut",
    header: "Statut",
    cell: ({ row }) => {
      const config = statutConfig[row.original.statut];
      return <Badge variant={config.variant}>{config.label}</Badge>;
    },
  },
];
