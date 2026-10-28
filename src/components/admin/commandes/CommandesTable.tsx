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
import { Badge } from "@/components/ui/badge";

type CommandesTableProps = {
  data: Commande[];
};

export function CommandesTable({ data }: CommandesTableProps) {
  const [commandeSelectionnee, setCommandeSelectionnee] =
    useState<Commande | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);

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

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table n'est pas mémoïsable par React Compiler, ce composant est donc laissé tel quel (sans effet fonctionnel)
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

  function ouvrirDetail(commande: Commande) {
    setSheetKey((k) => k + 1);
    setCommandeSelectionnee(commande);
    setSheetOuvert(true);
  }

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

  return (
    <>
      {/* Résultats + actions de page */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {commandesFiltrees.length} commande
          {commandesFiltrees.length > 1 ? "s" : ""}
        </p>
        <motion.div
          whileHover={!actualisationEnCours ? { scale: 1.03 } : undefined}
          whileTap={!actualisationEnCours ? { scale: 0.97 } : undefined}
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer disabled:cursor-not-allowed"
            onClick={handleActualiser}
            disabled={actualisationEnCours}
          >
            {actualisationEnCours ? (
              <Spinner className="size-4" />
            ) : (
              <RotateCw className="size-4" aria-hidden="true" />
            )}
            Actualiser
          </Button>
        </motion.div>
      </div>

      {/* Barre de filtres regroupée */}
      <div className="mb-6 flex flex-col flex-wrap items-stretch gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
        {" "}
        <Input
          placeholder="Rechercher (nom, prénom, email...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="w-full sm:max-w-xs"
        />
        <Select
          value={statutFiltre}
          onValueChange={(val) => setStatutFiltre(val ?? "tous")}
        >
          <SelectTrigger className="w-full sm:w-45 cursor-pointer">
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

      {/* VUE MOBILE : Cartes */}
      <div className="md:hidden flex flex-col gap-3">
        {table.getRowModel().rows.length > 0 ? (
          table.getRowModel().rows.map((row) => {
            const commande = row.original;
            return (
              <div
                key={row.id}
                className="bg-card border rounded-lg p-4 shadow-sm flex flex-col gap-2 cursor-pointer active:scale-[0.99] transition-transform"
                onClick={() => ouvrirDetail(commande)}
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-base">
                    {commande.prenom} {commande.nom}
                  </span>
                  <Badge
                    variant={statutConfig[commande.statut].variant}
                    className="shrink-0"
                  >
                    {statutConfig[commande.statut].label}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  <span className="truncate">{commande.email}</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center text-muted-foreground border rounded-lg bg-card">
            Aucune commande ne correspond à votre recherche.
          </div>
        )}
      </div>

      {/* VUE DESKTOP : Tableau */}
      <div className="hidden md:block overflow-hidden rounded-md border bg-card">
        {" "}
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
                  onClick={() => ouvrirDetail(row.original)}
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
        key={sheetKey}
        commande={commandeSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
      />
    </>
  );
}
