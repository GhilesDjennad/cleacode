"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { DemandeDevis } from "@/lib/types/demande-devis";

const statutConfig: Record<
  DemandeDevis["statut"],
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  nouvelle: { label: "Nouvelle", variant: "secondary" },
  devis_envoye: { label: "Devis envoyé", variant: "outline" },
  payee: { label: "Payée", variant: "default" },
  refusee: { label: "Refusée", variant: "destructive" },
  prete: { label: "Prête", variant: "outline" },
  remboursee: { label: "Remboursée", variant: "destructive" },
};

export const columns: ColumnDef<DemandeDevis>[] = [
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) =>
      new Date(row.original.createdAt).toLocaleDateString("fr-FR"),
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
    accessorKey: "telephone",
    header: "Téléphone",
  },
  {
    id: "montant",
    header: "Devis",
    cell: ({ row }) =>
      row.original.montantDevis
        ? `${row.original.montantDevis.toFixed(2)} €`
        : "—",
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
