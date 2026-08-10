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
import { motion } from "motion/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, ListX, RotateCw } from "lucide-react";
import { columns } from "./columns";
import { KeyDetailSheet } from "./KeyDetailSheet";
import { createClient } from "@/lib/supabase/client";
import { verifierUtilisationCleBrevetee } from "@/lib/catalogue/actions";
import type { CleBrevetee } from "@/lib/types/catalogue";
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
  const [rechercheMarque, setRechercheMarque] = useState("");
  const [rechercheMarqueVisible, setRechercheMarqueVisible] = useState(false);
  const [typeFiltre, setTypeFiltre] = useState<string>("tous");
  const [actualisationEnCours, startActualisation] = useTransition();

  const marquesDisponibles = useMemo(
    () => [...new Set(data.map((c) => c.marquePrincipale))].sort(),
    [data],
  );

  const marquesFiltrees = useMemo(() => {
    const r = rechercheMarque.toLowerCase();
    if (r === "") return marquesDisponibles;
    return marquesDisponibles.filter((m) => m.toLowerCase().includes(r));
  }, [marquesDisponibles, rechercheMarque]);

  function selectionnerMarque(marque: string) {
    setMarqueFiltre(marque);
    setRechercheMarqueVisible(false);
    setRechercheMarque("");
  }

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
    setRechercheMarque("");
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
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Input
          placeholder="Rechercher (référence, marque, modèle...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="max-w-xs"
        />

        <div className="relative flex flex-col gap-1.5">
          <Input
            className="w-45"
            placeholder="Rechercher une marque..."
            value={
              rechercheMarqueVisible
                ? rechercheMarque
                : marqueFiltre === "toutes"
                  ? "Toutes les marques"
                  : marqueFiltre
            }
            onChange={(e) => setRechercheMarque(e.target.value)}
            onFocus={() => {
              setRechercheMarqueVisible(true);
              setRechercheMarque("");
            }}
            onBlur={() =>
              setTimeout(() => setRechercheMarqueVisible(false), 150)
            }
          />
          {rechercheMarqueVisible && (
            <ul className="absolute top-full z-10 mt-1 max-h-64 w-45 overflow-y-auto rounded-md border bg-background shadow-md">
              <li>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                  onClick={() => selectionnerMarque("toutes")}
                >
                  Toutes les marques
                </button>
              </li>
              {marquesFiltrees.map((m) => (
                <li key={m}>
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                    onClick={() => selectionnerMarque(m)}
                  >
                    {m}
                  </button>
                </li>
              ))}
              {marquesFiltrees.length === 0 && (
                <li className="px-3 py-2 text-sm text-muted-foreground">
                  Aucune marque trouvée.
                </li>
              )}
            </ul>
          )}
        </div>

        <Select
          value={typeFiltre}
          onValueChange={(val) => setTypeFiltre(val ?? "tous")}
        >
          <SelectTrigger className="w-40 cursor-pointer">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les types</SelectItem>
            <SelectItem value="INDIVIDUELLE">INDIVIDUELLE</SelectItem>
            <SelectItem value="PASSE">PASSE</SelectItem>
          </SelectContent>
        </Select>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={reinitialiserFiltres}
            disabled={!filtresActifs}
          >
            <ListX className="size-4" />
            Supprimer les filtres
          </Button>
        </motion.div>

        <motion.div
          className="ml-auto"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
        >
          <Button className="w-full cursor-pointer" onClick={handleAjouter}>
            <Plus className="size-4" />
            Ajouter
          </Button>
        </motion.div>
      </div>

      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {clesFiltrees.length} résultat{clesFiltrees.length > 1 ? "s" : ""}{" "}
          trouvé{clesFiltrees.length > 1 ? "s" : ""}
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
        onVerifierUtilisation={verifierUtilisationCleBrevetee}
      />
    </>
  );
}
