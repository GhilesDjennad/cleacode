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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { columns } from "./columns";
import { KeyDetailSheet } from "./KeyDetailSheet";
import type { CleBrevetee } from "@/lib/types/catalogue";

type CatalogueTableProps = {
  data: CleBrevetee[];
};

const CLE_VIERGE: CleBrevetee = {
  reference: "",
  marquePrincipale: "",
  modele: "",
  prix: 0,
  type: "INDIVIDUELLE",
  delaiLivraison: "",
  prerequis: [],
};

export function CatalogueTable({ data }: CatalogueTableProps) {
  const [cles, setCles] = useState(data);
  const [cleSelectionnee, setCleSelectionnee] = useState<CleBrevetee | null>(
    null,
  );
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);

  const [recherche, setRecherche] = useState("");
  const [marqueFiltre, setMarqueFiltre] = useState<string>("toutes");
  const [modeleFiltre, setModeleFiltre] = useState<string>("tous");

  const marquesDisponibles = useMemo(
    () => [...new Set(cles.map((c) => c.marquePrincipale))],
    [cles],
  );
  const modelesDisponibles = useMemo(
    () => [...new Set(cles.map((c) => c.modele))],
    [cles],
  );

  const clesFiltrees = useMemo(() => {
    return cles.filter((c) => {
      const matchRecherche =
        recherche === "" ||
        c.reference.toLowerCase().includes(recherche.toLowerCase()) ||
        c.modele.toLowerCase().includes(recherche.toLowerCase());
      const matchMarque =
        marqueFiltre === "toutes" || c.marquePrincipale === marqueFiltre;
      const matchModele = modeleFiltre === "tous" || c.modele === modeleFiltre;
      return matchRecherche && matchMarque && matchModele;
    });
  }, [cles, recherche, marqueFiltre, modeleFiltre]);

  const table = useReactTable({
    data: clesFiltrees,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  function handleSave(cleModifiee: CleBrevetee) {
    setCles((prev) => {
      const existe = prev.some((c) => c.reference === cleModifiee.reference);
      if (existe) {
        return prev.map((c) =>
          c.reference === cleModifiee.reference ? cleModifiee : c,
        );
      }
      return [...prev, cleModifiee];
    });
  }

  function handleDelete(reference: string) {
    setCles((prev) => prev.filter((c) => c.reference !== reference));
  }

  function handleAjouter() {
    setSheetKey((k) => k + 1);
    setCleSelectionnee(CLE_VIERGE);
    setSheetOuvert(true);
  }

  return (
    <>
      {/* Barre de filtres + bouton ajouter */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Rechercher (référence, modèle...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="max-w-xs"
        />

        <Select
          value={marqueFiltre}
          onValueChange={(val) => setMarqueFiltre(val ?? "toutes")}
        >
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Marque" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="toutes">Toutes les marques</SelectItem>
            {marquesDisponibles.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={modeleFiltre}
          onValueChange={(val) => setModeleFiltre(val ?? "tous")}
        >
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Modèle" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les modèles</SelectItem>
            {modelesDisponibles.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          className="ml-auto bg-black font-bold text-white hover:bg-black/90"
          onClick={handleAjouter}
        >
          <Plus className="size-4" />
          Ajouter
        </Button>
      </div>

      {/* Tableau */}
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
                    setSheetKey((k) => k + 1);
                    setCleSelectionnee(row.original);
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
                  Aucune clé ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <KeyDetailSheet
        key={sheetKey}
        cle={cleSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </>
  );
}
