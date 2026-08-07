"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RotateCcw, RotateCw } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import type { CommandeFord } from "@/lib/types/commande-ford";
import { CommandeFordDetailSheet } from "./CommandeFordDetailSheet";

type CommandesFordTableProps = {
  commandes: CommandeFord[];
};

const STATUT_LABELS: Record<string, string> = {
  tous: "Tous les statuts",
  en_attente: "En attente",
  facturee: "Facturée",
};

export function CommandesFordTable({ commandes }: CommandesFordTableProps) {
  const [clientFiltre, setClientFiltre] = useState("tous");
  const [statutFiltre, setStatutFiltre] = useState("tous");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

  const router = useRouter();
  const [actualisationEnCours, startActualisation] = useTransition();

  const [commandeSelectionnee, setCommandeSelectionnee] =
    useState<CommandeFord | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);

  const clientsDisponibles = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of commandes) {
      map.set(
        c.clientId,
        `${c.numeroClient}${c.nomSociete ? ` - ${c.nomSociete}` : ""}`,
      );
    }
    return Array.from(map.entries());
  }, [commandes]);

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  function estDansLaPeriode(createdAt: string): boolean {
    const date = new Date(createdAt);
    if (dateDebut) {
      const debut = new Date(dateDebut);
      debut.setHours(0, 0, 0, 0);
      if (date < debut) return false;
    }
    if (dateFin) {
      const fin = new Date(dateFin);
      fin.setHours(23, 59, 59, 999);
      if (date > fin) return false;
    }
    return true;
  }

  const commandesFiltrees = useMemo(() => {
    return commandes.filter(
      (c) =>
        (clientFiltre === "tous" || c.clientId === clientFiltre) &&
        (statutFiltre === "tous" || c.statut === statutFiltre) &&
        estDansLaPeriode(c.createdAt),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commandes, clientFiltre, statutFiltre, dateDebut, dateFin]);

  function handleReinitialiserFiltres() {
    setClientFiltre("tous");
    setStatutFiltre("tous");
    setDateDebut("");
    setDateFin("");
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
          <Label className="text-xs text-muted-foreground">Statut</Label>
          <Select
            value={statutFiltre}
            onValueChange={(v) => setStatutFiltre(v ?? "tous")}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Filtrer par statut">
                {STATUT_LABELS[statutFiltre]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous les statuts</SelectItem>
              <SelectItem value="en_attente">En attente</SelectItem>
              <SelectItem value="facturee">Facturée</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Du</Label>
          <Input
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            className="w-40"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Au</Label>
          <Input
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            className="w-40"
          />
        </div>

        <Button
          variant="outline"
          onClick={handleReinitialiserFiltres}
          disabled={
            clientFiltre === "tous" &&
            statutFiltre === "tous" &&
            !dateDebut &&
            !dateFin
          }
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
      </div>

      <p className="mb-2 text-sm text-muted-foreground">
        {commandesFiltrees.length} résultat
        {commandesFiltrees.length !== 1 ? "s" : ""}
      </p>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Articles</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {commandesFiltrees.length > 0 ? (
              commandesFiltrees.map((c) => (
                <TableRow
                  key={c.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setCommandeSelectionnee(c);
                    setSheetOuvert(true);
                  }}
                >
                  <TableCell>
                    {new Date(c.createdAt).toLocaleDateString("fr-FR")}
                  </TableCell>
                  <TableCell>
                    {c.numeroClient}
                    {c.nomSociete && (
                      <span className="text-muted-foreground">
                        {" "}
                        - {c.nomSociete}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{c.lignes.length} article(s)</TableCell>
                  <TableCell>{c.total.toFixed(2)} €</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        c.statut === "en_attente" ? "secondary" : "default"
                      }
                    >
                      {c.statut === "en_attente" ? "En attente" : "Facturée"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  Aucune commande ne correspond à ces filtres.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <CommandeFordDetailSheet
        commande={commandeSelectionnee}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
      />
    </div>
  );
}
