"use client";

import { useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { columns } from "./columns";
import { CommandeDetailSheet } from "./CommandeDetailSheet";
import type { Commande } from "@/lib/types/commande";

type CommandesTableProps = {
  data: Commande[];
};

export function CommandesTable({ data }: CommandesTableProps) {
  const [commandeSelectionnee, setCommandeSelectionnee] =
    useState<Commande | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);

  const [recherche, setRecherche] = useState("");
  const [statutFiltre, setStatutFiltre] = useState<string>("tous");

  const commandesFiltrees = useMemo(() => {
    return data.filter((commande) => {
      const r = recherche.toLowerCase();
      const matchRecherche =
        r === "" ||
        commande.nom.toLowerCase().includes(r) ||
        commande.prenom.toLowerCase().includes(r) ||
        commande.email.toLowerCase().includes(r);
      const matchStatut =
        statutFiltre === "tous" || commande.statut === statutFiltre;
      return matchRecherche && matchStatut;
    });
  }, [data, recherche, statutFiltre]);

  const table = useReactTable({
    data: commandesFiltrees,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      {/* Barre de filtres */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Rechercher (nom, prénom, email...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="max-w-xs"
        />

        <Select
          value={statutFiltre}
          onValueChange={(val) => setStatutFiltre(val ?? "tous")}
        >
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les statuts</SelectItem>
            <SelectItem value="en_attente">En attente</SelectItem>
            <SelectItem value="payee">Payée</SelectItem>
            <SelectItem value="prete">Prête</SelectItem>
            <SelectItem value="livree">Livrée</SelectItem>
            <SelectItem value="annulee">Annulée</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="mb-2 text-sm text-muted-foreground">
        {commandesFiltrees.length} commande
        {commandesFiltrees.length > 1 ? "s" : ""}
      </p>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setCommandeSelectionnee(row.original);
                    setSheetOuvert(true);
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Aucune commande ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <CommandeDetailSheet
        commande={commandeSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
      />
    </>
  );
}
