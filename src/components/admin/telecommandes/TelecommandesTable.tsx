"use client";

import { useState, useMemo } from "react";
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
import { Plus, RotateCcw } from "lucide-react";
import { columns } from "./columns";
import { TelecommandeDetailSheet } from "./TelecommandeDetailSheet";
import { createClient } from "@/lib/supabase/client";
import type { Telecommande } from "@/lib/types/telecommande";
import { useTransition } from "react";
import { RotateCw } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

type TelecommandesTableProps = {
  data: Telecommande[];
};

const TELECOMMANDE_VIERGE: Telecommande = {
  id: "",
  marque: "",
  original: "",
  prix: 55,
};

function estErreurReseau(error: { code?: string | null }): boolean {
  return !error.code;
}

export function TelecommandesTable({ data }: TelecommandesTableProps) {
  const router = useRouter();
  const supabase = createClient();

  const [telecommandeSelectionnee, setTelecommandeSelectionnee] =
    useState<Telecommande | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);

  const [recherche, setRecherche] = useState("");

  const [actualisationEnCours, startActualisation] = useTransition();

  const telecommandesFiltrees = useMemo(() => {
    const r = recherche.toLowerCase();
    return data.filter(
      (t) =>
        r === "" ||
        t.marque.toLowerCase().includes(r) ||
        t.original.toLowerCase().includes(r),
    );
  }, [data, recherche]);

  const table = useReactTable({
    data: telecommandesFiltrees,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  async function handleSave(telecommande: Telecommande, estNouvelle: boolean) {
    const ligneDb = {
      marque: telecommande.marque,
      original: telecommande.original,
      frequence_mhz: telecommande.frequenceMhz ?? null,
      nombre_boutons: telecommande.nombreBoutons ?? null,
      prix: telecommande.prix,
      image: telecommande.image ?? null,
    };

    if (estNouvelle) {
      const { error } = await supabase.from("telecommandes").insert(ligneDb);
      if (error) {
        toast.error(
          estErreurReseau(error)
            ? "Une erreur est survenue, réessayez plus tard."
            : `Erreur lors de la création : ${error.message}`,
        );
        return;
      }
      toast.success(`Télécommande "${telecommande.marque}" créée avec succès.`);
    } else {
      const { error, count } = await supabase
        .from("telecommandes")
        .update(ligneDb, { count: "exact" })
        .eq("id", telecommande.id);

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
          "Cette télécommande n'existe plus (peut-être supprimée entre-temps).",
        );
        return;
      }
      toast.success(
        `Télécommande "${telecommande.marque}" modifiée avec succès.`,
      );
    }
    setSheetOuvert(false);
    router.refresh();
  }

  async function handleDelete(id: string) {
    const { error } = await supabase
      .from("telecommandes")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error(
        estErreurReseau(error)
          ? "Une erreur est survenue, réessayez plus tard."
          : `Erreur lors de la suppression : ${error.message}`,
      );
      return;
    }
    toast.success("Télécommande supprimée avec succès.");
    setSheetOuvert(false);
    router.refresh();
  }

  function handleAjouter() {
    setSheetKey((k) => k + 1);
    setTelecommandeSelectionnee(TELECOMMANDE_VIERGE);
    setSheetOuvert(true);
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Rechercher (marque, originale...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="max-w-xs"
        />

        <Button
          variant="outline"
          size="sm"
          onClick={() => setRecherche("")}
          disabled={recherche === ""}
        >
          <RotateCcw className="size-4" />
          Réinitialiser
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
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

        <Button
          className="bg-black font-bold text-white hover:bg-black/90"
          onClick={handleAjouter}
        >
          <Plus className="size-4" />
          Ajouter
        </Button>
      </div>

      <p className="mb-2 text-sm text-muted-foreground">
        {telecommandesFiltrees.length} résultat
        {telecommandesFiltrees.length > 1 ? "s" : ""} trouvé
        {telecommandesFiltrees.length > 1 ? "s" : ""}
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
                    setSheetKey((k) => k + 1);
                    setTelecommandeSelectionnee(row.original);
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
                  Aucune télécommande ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <TelecommandeDetailSheet
        key={sheetKey}
        telecommande={telecommandeSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </>
  );
}
