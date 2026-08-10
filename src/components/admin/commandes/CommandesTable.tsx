"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import { RotateCw } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { motion } from "motion/react";

type CommandesTableProps = {
  data: Commande[];
};

export function CommandesTable({ data }: CommandesTableProps) {
  const [commandeSelectionnee, setCommandeSelectionnee] =
    useState<Commande | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);

  const [recherche, setRecherche] = useState("");
  const [statutFiltre, setStatutFiltre] = useState<string>("tous");

  const router = useRouter();
  const [actualisationEnCours, startActualisation] = useTransition();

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

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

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
          <SelectTrigger className="w-45 cursor-pointer">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les statuts</SelectItem>
            <SelectItem value="en_attente">En attente</SelectItem>
            <SelectItem value="payee">Payée</SelectItem>
            <SelectItem value="prete">Prête</SelectItem>
            <SelectItem value="remboursee">Remboursée</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {commandesFiltrees.length} commande
          {commandesFiltrees.length > 1 ? "s" : ""}
        </p>
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={handleActualiser}
            disabled={actualisationEnCours}
          >
            {actualisationEnCours ? (
              <Spinner className="size-4" />
            ) : (
              <RotateCw className="size-4" />
            )}
            Actualiser
          </Button>
        </motion.div>
      </div>

      <div className="overflow-hidden rounded-md border">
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
