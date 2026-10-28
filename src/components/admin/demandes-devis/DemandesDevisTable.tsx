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
import { Badge } from "@/components/ui/badge";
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
  const [sheetKey, setSheetKey] = useState(0);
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

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table n'est pas mémoïsable par React Compiler, ce composant est donc laissé tel quel (sans effet fonctionnel)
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

  function ouvrirDetail(demande: DemandeDevis) {
    setSheetKey((k) => k + 1);
    setDemandeSelectionnee(demande);
    setSheetOuvert(true);
  }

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

  return (
    <>
      {/* Résultats + actions de page */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {demandesFiltrees.length} demande
          {demandesFiltrees.length > 1 ? "s" : ""}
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
      <div className="mb-6 flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <Input
          placeholder="Rechercher (nom, email...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="w-full sm:max-w-xs"
        />

        <Select
          value={statutFiltre}
          onValueChange={(v) => setStatutFiltre(v ?? "tous")}
        >
          <SelectTrigger className="w-full cursor-pointer sm:w-45">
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

      {/* Cartes — mobile/tablette portrait uniquement */}
      <div className="flex flex-col gap-3 md:hidden">
        {demandesFiltrees.length > 0 ? (
          demandesFiltrees.map((demande) => (
            <div
              key={demande.id}
              onClick={() => ouvrirDetail(demande)}
              className="cursor-pointer rounded-lg border bg-card p-4 shadow-sm transition-transform active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {demande.prenom} {demande.nom}
                  </p>

                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {demande.email}
                  </p>
                </div>

                <Badge
                  variant={statutConfig[demande.statut].variant}
                  className="shrink-0"
                >
                  {statutConfig[demande.statut].label}
                </Badge>
              </div>
            </div>
          ))
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Aucune demande ne correspond à votre recherche.
          </p>
        )}
      </div>

      {/* Tableau — desktop/tablette large uniquement */}
      <div className="hidden overflow-hidden rounded-md border bg-card md:block">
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
                  Aucune demande ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DemandeDevisDetailSheet
        key={sheetKey}
        demande={demandeSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
      />
    </>
  );
}
