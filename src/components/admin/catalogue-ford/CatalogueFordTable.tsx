"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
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
import { Plus, RotateCw } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { columns } from "./columns";
import { CleFordDetailSheet } from "./CleFordDetailSheet";
import { createClient } from "@/lib/supabase/client";
import { verifierUtilisationCleFord } from "@/lib/ford/actions";
import type { CleFord } from "@/lib/types/cle-ford";
import { motion } from "motion/react";

type CatalogueFordTableProps = {
  data: CleFord[];
};

const CLE_FORD_VIERGE: CleFord = {
  id: "",
  referencesFord: [],
  referenceCleacode: "",
  prix: 0,
};

function estErreurReseau(error: { code?: string | null }): boolean {
  return !error.code;
}

export function CatalogueFordTable({ data }: CatalogueFordTableProps) {
  const router = useRouter();
  const supabase = createClient();

  const [cleFordSelectionnee, setCleFordSelectionnee] =
    useState<CleFord | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);
  const [recherche, setRecherche] = useState("");
  const [actualisationEnCours, startActualisation] = useTransition();

  const clesFiltrees = useMemo(() => {
    const r = recherche.toLowerCase();
    return data.filter(
      (c) =>
        r === "" ||
        c.referenceCleacode.toLowerCase().includes(r) ||
        c.referencesFord.some((ref) => ref.toLowerCase().includes(r)),
    );
  }, [data, recherche]);

  const table = useReactTable({
    data: clesFiltrees,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  async function handleSave(cleFord: CleFord, estNouvelle: boolean) {
    const ligneDb = {
      reference_cleacode: cleFord.referenceCleacode,
      references_ford: cleFord.referencesFord,
      prix: cleFord.prix,
      image: cleFord.image ?? null,
    };

    if (estNouvelle) {
      const { error } = await supabase.from("cles_ford").insert(ligneDb);
      if (error) {
        toast.error(
          estErreurReseau(error)
            ? "Une erreur est survenue, réessayez plus tard."
            : `Erreur lors de la création : ${error.message}`,
        );
        return;
      }
      toast.success(
        `Clé FORD "${cleFord.referenceCleacode}" créée avec succès.`,
      );
    } else {
      const { error, count } = await supabase
        .from("cles_ford")
        .update(ligneDb, { count: "exact" })
        .eq("id", cleFord.id);

      if (error) {
        toast.error(
          estErreurReseau(error)
            ? "Une erreur est survenue, réessayez plus tard."
            : `Erreur lors de la modification : ${error.message}`,
        );
        return;
      }
      if (count === 0) {
        toast.error(
          "Cette clé n'existe plus (peut-être supprimée entre-temps).",
        );
        return;
      }
      toast.success(
        `Clé FORD "${cleFord.referenceCleacode}" modifiée avec succès.`,
      );
    }
    setSheetOuvert(false);
    router.refresh();
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("cles_ford").delete().eq("id", id);

    if (error) {
      toast.error(
        estErreurReseau(error)
          ? "Une erreur est survenue, réessayez plus tard."
          : `Erreur lors de la suppression : ${error.message}`,
      );
      return;
    }
    toast.success("Clé FORD supprimée avec succès.");
    setSheetOuvert(false);
    router.refresh();
  }

  function handleAjouter() {
    setSheetKey((k) => k + 1);
    setCleFordSelectionnee(CLE_FORD_VIERGE);
    setSheetOuvert(true);
  }

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  return (
    <>
      {/* Contrôles et Filtres */}
      <div className="mb-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
        <Input
          placeholder="Rechercher (réf. Cleacode, réf. Ford...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="w-full sm:max-w-xs"
        />

        <motion.div
          className="w-full sm:w-auto sm:ml-auto"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
        >
          <Button
            className="w-full sm:w-auto cursor-pointer"
            onClick={handleAjouter}
          >
            <Plus className="size-4 mr-2" />
            Ajouter
          </Button>
        </motion.div>
      </div>

      {/* Ligne info + actualiser */}
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {clesFiltrees.length} résultat{clesFiltrees.length > 1 ? "s" : ""}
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
              <RotateCw className="size-4" />
            )}
            Actualiser
          </Button>
        </motion.div>
      </div>

      {/* VUE MOBILE : Cartes */}
      <div className="md:hidden flex flex-col gap-3">
        {table.getRowModel().rows.length > 0 ? (
          table.getRowModel().rows.map((row) => {
            const cle = row.original;
            return (
              <div
                key={row.id}
                className="bg-card border rounded-lg p-4 shadow-sm flex flex-col gap-2 cursor-pointer active:scale-[0.99] transition-transform"
                onClick={() => {
                  setSheetKey((k) => k + 1);
                  setCleFordSelectionnee(cle);
                  setSheetOuvert(true);
                }}
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-base">
                    {cle.referenceCleacode}
                  </span>
                  <span className="font-bold text-primary">
                    {cle.prix.toFixed(2)} €
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  <span className="line-clamp-2">
                    Réf. Ford:{" "}
                    {cle.referencesFord.length > 0
                      ? cle.referencesFord.join(", ")
                      : "—"}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center text-muted-foreground border rounded-lg bg-card">
            Aucune clé FORD ne correspond à votre recherche.
          </div>
        )}
      </div>

      {/* VUE DESKTOP : Tableau */}
      <div className="hidden md:block overflow-hidden rounded-md border">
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
                    setCleFordSelectionnee(row.original);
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
                  Aucune clé FORD ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <CleFordDetailSheet
        key={sheetKey}
        cleFord={cleFordSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
        onSave={handleSave}
        onDelete={handleDelete}
        onVerifierUtilisation={verifierUtilisationCleFord}
      />
    </>
  );
}
