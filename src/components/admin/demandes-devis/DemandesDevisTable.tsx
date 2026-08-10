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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { RotateCw } from "lucide-react";
import { columns } from "./columns";
import { DemandeDevisDetailSheet } from "./DemandeDevisDetailSheet";
import type { DemandeDevis } from "@/lib/types/demande-devis";
import { motion } from "motion/react";

type DemandesDevisTableProps = {
  data: DemandeDevis[];
};

export function DemandesDevisTable({ data }: DemandesDevisTableProps) {
  const router = useRouter();
  const [recherche, setRecherche] = useState("");
  const [statutFiltre, setStatutFiltre] = useState("tous");
  const [demandeSelectionnee, setDemandeSelectionnee] =
    useState<DemandeDevis | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [actualisationEnCours, startActualisation] = useTransition();

  const demandesFiltrees = useMemo(() => {
    return data.filter((d) => {
      const r = recherche.toLowerCase();
      const matchRecherche =
        r === "" ||
        d.nom.toLowerCase().includes(r) ||
        d.prenom.toLowerCase().includes(r) ||
        d.email.toLowerCase().includes(r);
      const matchStatut = statutFiltre === "tous" || d.statut === statutFiltre;
      return matchRecherche && matchStatut;
    });
  }, [data, recherche, statutFiltre]);

  const table = useReactTable({
    data: demandesFiltrees,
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
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Rechercher (nom, email...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="max-w-xs"
        />

        <Select
          value={statutFiltre}
          onValueChange={(v) => setStatutFiltre(v ?? "tous")}
        >
          <SelectTrigger className="w-45 cursor-pointer">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les statuts</SelectItem>
            <SelectItem value="nouvelle">Nouvelle</SelectItem>
            <SelectItem value="devis_envoye">Devis envoyé</SelectItem>
            <SelectItem value="payee">Payée</SelectItem>
            <SelectItem value="refusee">Refusée</SelectItem>
            <SelectItem value="prete">Prête</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {demandesFiltrees.length} demande
          {demandesFiltrees.length > 1 ? "s" : ""}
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
                    setDemandeSelectionnee(row.original);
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
                  Aucune demande ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DemandeDevisDetailSheet
        demande={demandeSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
      />
    </>
  );
}
