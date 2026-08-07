"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Sparkles, RotateCcw, RotateCw } from "lucide-react";
import { genererFacturesDuMois } from "@/lib/ford/actions";
import { FactureDetailSheet } from "./FactureDetailSheet";
import type { CommandeFord, FactureFord } from "@/lib/types/commande-ford";

type FacturesFordTableProps = {
  commandes: CommandeFord[];
  factures: FactureFord[];
};

const NOMS_MOIS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

const ANNEE_ACTUELLE = new Date().getFullYear();
const ANNEES_DISPONIBLES = [
  ANNEE_ACTUELLE,
  ANNEE_ACTUELLE - 1,
  ANNEE_ACTUELLE - 2,
];

export function FacturesFordTable({
  commandes,
  factures,
}: FacturesFordTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [moisChoisi, setMoisChoisi] = useState("");
  const [anneeChoisie, setAnneeChoisie] = useState(String(ANNEE_ACTUELLE));
  const [erreur, setErreur] = useState<string | null>(null);

  const [clientFiltre, setClientFiltre] = useState("tous");
  const [periodeFiltre, setPeriodeFiltre] = useState("tous");
  const [actualisationEnCours, startActualisation] = useTransition();

  const [factureSelectionnee, setFactureSelectionnee] =
    useState<FactureFord | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);

  const clientsDisponibles = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of factures) {
      map.set(
        f.clientId,
        `${f.numeroClient}${f.nomSociete ? ` - ${f.nomSociete}` : ""}`,
      );
    }
    return Array.from(map.entries());
  }, [factures]);

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  const periodesDisponibles = useMemo(() => {
    const set = new Set(factures.map((f) => f.periode));
    return Array.from(set).sort().reverse();
  }, [factures]);

  const facturesFiltrees = useMemo(() => {
    return factures.filter(
      (f) =>
        (clientFiltre === "tous" || f.clientId === clientFiltre) &&
        (periodeFiltre === "tous" || f.periode === periodeFiltre),
    );
  }, [factures, clientFiltre, periodeFiltre]);

  function handleReinitialiserFiltres() {
    setClientFiltre("tous");
    setPeriodeFiltre("tous");
  }

  function handleGenerer() {
    setErreur(null);
    if (!moisChoisi) {
      setErreur("Merci de choisir un mois.");
      return;
    }

    const moisFormate = `${anneeChoisie}-${moisChoisi.padStart(2, "0")}`;

    startTransition(async () => {
      const resultat = await genererFacturesDuMois(moisFormate);

      if (!resultat.success) {
        setErreur(resultat.message ?? "Une erreur est survenue.");
        return;
      }

      if (resultat.count === 0) {
        toast.success("Aucune commande à facturer pour ce mois.");
      } else {
        toast.success(
          `${resultat.count} facture${resultat.count > 1 ? "s" : ""} générée${resultat.count > 1 ? "s" : ""} avec succès.`,
        );
      }

      setDialogOuvert(false);
      setMoisChoisi("");
      router.refresh();
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Client</Label>
          <Select
            value={clientFiltre}
            onValueChange={(v) => setClientFiltre(v ?? "tous")}
          >
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Filtrer par client">
                {clientFiltre === "tous"
                  ? "Tous les clients"
                  : clientsDisponibles.find(([id]) => id === clientFiltre)?.[1]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous les clients</SelectItem>
              {clientsDisponibles.map(([id, label]) => (
                <SelectItem key={id} value={id}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Mois</Label>
          <Select
            value={periodeFiltre}
            onValueChange={(v) => setPeriodeFiltre(v ?? "tous")}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Filtrer par mois">
                {periodeFiltre === "tous" ? "Tous les mois" : periodeFiltre}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous les mois</SelectItem>
              {periodesDisponibles.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          onClick={handleReinitialiserFiltres}
          disabled={clientFiltre === "tous" && periodeFiltre === "tous"}
        >
          <RotateCcw className="size-4" />
          Réinitialiser
        </Button>

        <Button
          variant="outline"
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

        <Button className="ml-auto" onClick={() => setDialogOuvert(true)}>
          <Sparkles className="size-4" />
          Générer les factures du mois
        </Button>
      </div>

      <p className="mb-2 text-sm text-muted-foreground">
        {facturesFiltrees.length} résultat
        {facturesFiltrees.length !== 1 ? "s" : ""}
      </p>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Période</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Montant</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {facturesFiltrees.length > 0 ? (
              facturesFiltrees.map((f) => (
                <TableRow
                  key={f.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setFactureSelectionnee(f);
                    setSheetOuvert(true);
                  }}
                >
                  <TableCell>{f.periode}</TableCell>
                  <TableCell>{f.numeroClient}</TableCell>
                  <TableCell>{f.nomSociete || "—"}</TableCell>
                  <TableCell>{f.montantTotal.toFixed(2)} €</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-24 text-center text-muted-foreground"
                >
                  Aucune facture ne correspond à ces filtres.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOuvert} onOpenChange={setDialogOuvert}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Générer les factures du mois</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Toutes les commandes en attente du mois choisi seront regroupées
              en une facture par client.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Mois</Label>
                <Select
                  value={moisChoisi}
                  onValueChange={(v) => setMoisChoisi(v ?? "")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir">
                      {moisChoisi
                        ? NOMS_MOIS[Number(moisChoisi) - 1]
                        : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {NOMS_MOIS.map((nom, index) => (
                      <SelectItem
                        key={nom}
                        value={String(index + 1).padStart(2, "0")}
                      >
                        {nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>Année</Label>
                <Select
                  value={anneeChoisie}
                  onValueChange={(v) =>
                    setAnneeChoisie(v ?? String(ANNEE_ACTUELLE))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir">
                      {anneeChoisie}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ANNEES_DISPONIBLES.map((annee) => (
                      <SelectItem key={annee} value={String(annee)}>
                        {annee}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {erreur && <p className="text-xs text-destructive">{erreur}</p>}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOuvert(false)}
              disabled={isPending}
            >
              Annuler
            </Button>
            <Button onClick={handleGenerer} disabled={isPending}>
              {isPending && <Spinner className="size-4" />}
              Générer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FactureDetailSheet
        facture={factureSelectionnee}
        commandes={commandes}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
      />
    </div>
  );
}
