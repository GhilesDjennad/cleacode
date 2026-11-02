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
import { Badge } from "@/components/ui/badge";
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
  prixPro: undefined,
  type: "INDIVIDUELLE",
  delaiLivraison: "",
  prerequis: [],
  attestations: [],
};

function versLigneDb(cle: CleBrevetee) {
  return {
    reference: cle.reference,
    marque_principale: cle.marquePrincipale,
    modele: cle.modele,
    marque_alternative: cle.marqueAlternative || null,
    prix: cle.prix,
    prix_pro: cle.prixPro ?? null,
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
    attestations: cle.attestations ?? [],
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
    (document.activeElement as HTMLElement | null)?.blur();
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

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table n'est pas mémoïsable par React Compiler, ce composant est donc laissé tel quel (sans effet fonctionnel)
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
      {/* Résultats + actions de page */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {clesFiltrees.length} résultat{clesFiltrees.length > 1 ? "s" : ""}{" "}
          trouvé{clesFiltrees.length > 1 ? "s" : ""}
        </p>

        <div className="flex items-center gap-2">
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
                <Spinner className="size-4 mr-2" />
              ) : (
                <RotateCw className="size-4 mr-2" aria-hidden="true" />
              )}
              Actualiser
            </Button>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.2 }}
          >
            <Button className="cursor-pointer" onClick={handleAjouter}>
              <Plus className="size-4 mr-2" aria-hidden="true" />
              Ajouter
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Barre de filtres regroupée */}
      <div className="mb-6 flex flex-col flex-wrap items-stretch gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
        {" "}
        <Input
          placeholder="Rechercher (référence, marque, modèle...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="w-full sm:max-w-xs"
        />
        <div className="relative flex flex-col gap-1.5 w-full sm:w-auto">
          <Input
            className="w-full sm:w-45"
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
            onBlur={() => setRechercheMarqueVisible(false)}
          />
          {rechercheMarqueVisible && (
            <ul
              onMouseDown={(e) => e.preventDefault()}
              className="absolute top-full z-10 mt-1 max-h-64 w-full sm:w-45 overflow-y-auto rounded-md border bg-popover shadow-md"
            >
              <li>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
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
          <SelectTrigger className="w-full sm:w-40 cursor-pointer">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les types</SelectItem>
            <SelectItem value="INDIVIDUELLE">INDIVIDUELLE</SelectItem>
            <SelectItem value="PASSE">PASSE</SelectItem>
          </SelectContent>
        </Select>
        <motion.div
          className="w-full sm:w-auto sm:ml-auto"
          whileHover={filtresActifs ? { scale: 1.03 } : undefined}
          whileTap={filtresActifs ? { scale: 0.97 } : undefined}
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="outline"
            className="w-full cursor-pointer disabled:cursor-not-allowed sm:w-auto"
            onClick={reinitialiserFiltres}
            disabled={!filtresActifs}
          >
            <ListX className="size-4 mr-2" aria-hidden="true" />
            Supprimer les filtres
          </Button>
        </motion.div>
      </div>

      {/* VUE MOBILE : Cartes (Marque et Modèle sur des lignes séparées) */}
      <div className="md:hidden flex flex-col gap-3">
        {table.getRowModel().rows.length > 0 ? (
          table.getRowModel().rows.map((row) => {
            const cle = row.original;
            return (
              <div
                key={cle.reference}
                className="bg-card border rounded-lg p-4 shadow-sm flex flex-col gap-2 cursor-pointer active:scale-[0.99] transition-transform"
                onClick={() => {
                  setSheetKey((k) => k + 1);
                  setCleSelectionnee(cle);
                  setSheetOuvert(true);
                }}
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-base">
                    {cle.reference}
                  </span>
                  <span className="font-bold text-primary">
                    {cle.prix.toFixed(2)} €
                  </span>
                </div>
                <div className="flex flex-col text-sm text-muted-foreground mt-1 gap-0.5">
                  <span className="font-medium text-foreground">
                    {cle.marquePrincipale}
                  </span>
                  <span>{cle.modele}</span>
                </div>
                <div className="flex justify-end mt-1">
                  <Badge
                    variant={cle.type === "PASSE" ? "secondary" : "default"}
                  >
                    {cle.type}
                  </Badge>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center text-muted-foreground border rounded-lg bg-card">
            Aucune clé ne correspond à votre recherche.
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
