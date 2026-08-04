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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, RotateCcw } from "lucide-react";
import { columns } from "./columns";
import { KeyDetailSheet } from "./KeyDetailSheet";
import { createClient } from "@/lib/supabase/client";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { useTransition } from "react";
import { RotateCw } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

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

// Convertit une clé (camelCase, côté app) vers une ligne de table (snake_case, côté base)
function versLigneDb(cle: CleBrevetee) {
  return {
    reference: cle.reference,
    marque_principale: cle.marquePrincipale,
    modele: cle.modele,
    marque_alternative: cle.marqueAlternative || null,
    prix: cle.prix,
    type: cle.type,
    delai_livraison: cle.delaiLivraison || null,
    prerequis: cle.prerequis,
    designation: cle.designation
      ? cle.designation
          .split("\n")
          .map((ligne) => ligne.trim())
          .filter((ligne) => ligne !== "")
      : null,
    image: cle.image || null,
  };
}

function estErreurReseau(error: { code?: string | null }): boolean {
  return !error.code;
}

export function CatalogueTable({ data }: CatalogueTableProps) {
  const router = useRouter();
  const supabase = createClient();

  const [cleSelectionnee, setCleSelectionnee] = useState<CleBrevetee | null>(
    null,
  );
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);

  const [recherche, setRecherche] = useState("");
  const [marqueFiltre, setMarqueFiltre] = useState<string>("toutes");
  const [typeFiltre, setTypeFiltre] = useState<string>("tous");
  const [actualisationEnCours, startActualisation] = useTransition();

  const marquesDisponibles = useMemo(
    () => [...new Set(data.map((c) => c.marquePrincipale))].sort(),
    [data],
  );

  const clesFiltrees = useMemo(() => {
    return data.filter((c) => {
      const r = recherche.toLowerCase();
      const matchRecherche =
        r === "" ||
        c.reference.toLowerCase().includes(r) ||
        c.marquePrincipale.toLowerCase().includes(r) ||
        c.modele.toLowerCase().includes(r);
      const matchMarque =
        marqueFiltre === "toutes" || c.marquePrincipale === marqueFiltre;
      const matchType = typeFiltre === "tous" || c.type === typeFiltre;
      return matchRecherche && matchMarque && matchType;
    });
  }, [data, recherche, marqueFiltre, typeFiltre]);

  const filtresActifs =
    recherche !== "" || marqueFiltre !== "toutes" || typeFiltre !== "tous";

  function reinitialiserFiltres() {
    setRecherche("");
    setMarqueFiltre("toutes");
    setTypeFiltre("tous");
  }

  const table = useReactTable({
    data: clesFiltrees,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  async function handleSave(cle: CleBrevetee, estNouvelle: boolean) {
    if (estNouvelle) {
      const { error } = await supabase
        .from("cles_brevetees")
        .insert(versLigneDb(cle));

      if (error) {
        if (estErreurReseau(error)) {
          toast.error("Une erreur est survenue, réessayez plus tard.");
        } else if (error.code === "23505") {
          toast.error(
            `Une clé avec la référence "${cle.reference}" existe déjà.`,
          );
        } else {
          toast.error(`Erreur lors de la création : ${error.message}`);
        }
        return;
      }
      toast.success(`Clé "${cle.reference}" créée avec succès.`);
    } else {
      const { error, count } = await supabase
        .from("cles_brevetees")
        .update(versLigneDb(cle), { count: "exact" })
        .eq("reference", cle.reference);

      if (error) {
        if (estErreurReseau(error)) {
          toast.error("Une erreur est survenue, réessayez plus tard.");
        } else {
          toast.error(`Erreur lors de la modification : ${error.message}`);
        }
        return;
      }
      if (count === 0) {
        toast.error(
          "Cette clé n'existe plus (peut-être supprimée entre-temps).",
        );
        return;
      }
      toast.success(`Clé "${cle.reference}" modifiée avec succès.`);
    }
    router.refresh();
  }

  async function handleDelete(reference: string) {
    const { error } = await supabase
      .from("cles_brevetees")
      .delete()
      .eq("reference", reference);

    if (error) {
      if (estErreurReseau(error)) {
        toast.error("Une erreur est survenue, réessayez plus tard.");
      } else {
        toast.error(`Erreur lors de la suppression : ${error.message}`);
      }
      return;
    }
    toast.success(`Clé "${reference}" supprimée avec succès.`);
    router.refresh();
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
          placeholder="Rechercher (référence, marque, modèle...)"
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
          value={typeFiltre}
          onValueChange={(val) => setTypeFiltre(val ?? "tous")}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les types</SelectItem>
            <SelectItem value="INDIVIDUELLE">INDIVIDUELLE</SelectItem>
            <SelectItem value="PASSE">PASSE</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          onClick={reinitialiserFiltres}
          disabled={!filtresActifs}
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
        {clesFiltrees.length} résultat{clesFiltrees.length > 1 ? "s" : ""}{" "}
        trouvé{clesFiltrees.length > 1 ? "s" : ""}
      </p>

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
