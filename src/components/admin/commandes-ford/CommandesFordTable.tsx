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
import { RotateCw, ListX } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import type { CommandeFord } from "@/lib/types/commande-ford";
import { CommandeFordDetailSheet } from "./CommandeFordDetailSheet";
import { motion } from "motion/react";

type CommandesFordTableProps = {
  commandes: CommandeFord[];
};

const STATUT_LABELS: Record<string, string> = {
  tous: "Tous les statuts",
  en_attente: "En attente",
  facturee: "Facturée",
};

export function CommandesFordTable({ commandes }: CommandesFordTableProps) {
  const router = useRouter();
  const [actualisationEnCours, startActualisation] = useTransition();

  const [clientFiltre, setClientFiltre] = useState("tous");
  const [rechercheClient, setRechercheClient] = useState("");
  const [rechercheClientVisible, setRechercheClientVisible] = useState(false);
  const [statutFiltre, setStatutFiltre] = useState("tous");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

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

  const clientsFiltresRecherche = useMemo(() => {
    const r = rechercheClient.toLowerCase();
    if (r === "") return clientsDisponibles;
    return clientsDisponibles.filter(([, label]) =>
      label.toLowerCase().includes(r),
    );
  }, [clientsDisponibles, rechercheClient]);

  const labelClientSelectionne =
    clientFiltre === "tous"
      ? "Tous les clients"
      : (clientsDisponibles.find(([id]) => id === clientFiltre)?.[1] ??
        "Tous les clients");

  function selectionnerClient(id: string) {
    setClientFiltre(id);
    setRechercheClientVisible(false);
    setRechercheClient("");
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

  function handleSupprimerFiltres() {
    setClientFiltre("tous");
    setRechercheClient("");
    setStatutFiltre("tous");
    setDateDebut("");
    setDateFin("");
  }

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  return (
    <div>
      {/* Filtres */}
      <div className="mb-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-3">
        <div className="relative flex flex-col gap-1.5 w-full sm:w-auto">
          <Label className="text-xs text-muted-foreground">Client</Label>
          <Input
            className="w-full sm:w-56"
            placeholder="Rechercher un client..."
            value={
              rechercheClientVisible ? rechercheClient : labelClientSelectionne
            }
            onChange={(e) => setRechercheClient(e.target.value)}
            onFocus={() => {
              setRechercheClientVisible(true);
              setRechercheClient("");
            }}
            onBlur={() =>
              setTimeout(() => setRechercheClientVisible(false), 150)
            }
          />
          {rechercheClientVisible && (
            <ul className="absolute top-full z-10 mt-1 max-h-64 w-full sm:w-56 overflow-y-auto rounded-md border bg-background shadow-md">
              <li>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                  onClick={() => selectionnerClient("tous")}
                >
                  Tous les clients
                </button>
              </li>
              {clientsFiltresRecherche.map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                    onClick={() => selectionnerClient(id)}
                  >
                    {label}
                  </button>
                </li>
              ))}
              {clientsFiltresRecherche.length === 0 && (
                <li className="px-3 py-2 text-sm text-muted-foreground">
                  Aucun client trouvé.
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-auto">
          <Label className="text-xs text-muted-foreground">Statut</Label>
          <Select
            value={statutFiltre}
            onValueChange={(v) => setStatutFiltre(v ?? "tous")}
          >
            <SelectTrigger className="w-full sm:w-44 cursor-pointer">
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

        <div className="flex flex-col gap-1.5 w-full sm:w-auto">
          <Label className="text-xs text-muted-foreground">Du</Label>
          <Input
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            className="w-full sm:w-40 cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-auto">
          <Label className="text-xs text-muted-foreground">Au</Label>
          <Input
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            className="w-full sm:w-40 cursor-pointer"
          />
        </div>

        <motion.div
          className="w-full sm:w-auto"
          whileHover={
            !(
              clientFiltre === "tous" &&
              statutFiltre === "tous" &&
              !dateDebut &&
              !dateFin
            )
              ? { scale: 1.03 }
              : undefined
          }
          whileTap={
            !(
              clientFiltre === "tous" &&
              statutFiltre === "tous" &&
              !dateDebut &&
              !dateFin
            )
              ? { scale: 0.97 }
              : undefined
          }
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="outline"
            className="w-full cursor-pointer disabled:cursor-not-allowed sm:w-auto"
            onClick={handleSupprimerFiltres}
            disabled={
              clientFiltre === "tous" &&
              statutFiltre === "tous" &&
              !dateDebut &&
              !dateFin
            }
          >
            <ListX className="size-4" />
            Supprimer les filtres
          </Button>
        </motion.div>
      </div>

      {/* Ligne info + actualiser, juste au-dessus du tableau */}
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {commandesFiltrees.length} résultat
          {commandesFiltrees.length !== 1 ? "s" : ""}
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
        {commandesFiltrees.length > 0 ? (
          commandesFiltrees.map((c) => (
            <div
              key={c.id}
              className="bg-card border rounded-lg p-4 shadow-sm flex flex-col gap-2 cursor-pointer active:scale-[0.99] transition-transform"
              onClick={() => {
                setCommandeSelectionnee(c);
                setSheetOuvert(true);
              }}
            >
              <div className="flex justify-between items-start">
                <span className="font-semibold text-base">
                  {new Date(c.createdAt).toLocaleDateString("fr-FR")}
                </span>
                <span className="font-bold text-primary">
                  {c.total.toFixed(2)} €
                </span>
              </div>
              <div className="flex flex-col text-sm text-muted-foreground">
                <span>
                  Client: {c.numeroClient}
                  {c.nomSociete && ` - ${c.nomSociete}`}
                </span>
                <span>{c.lignes.length} article(s)</span>
              </div>
              <div className="mt-1">
                <Badge
                  variant={c.statut === "en_attente" ? "secondary" : "default"}
                >
                  {c.statut === "en_attente" ? "En attente" : "Facturée"}
                </Badge>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-muted-foreground border rounded-lg bg-card">
            Aucune commande ne correspond à ces filtres.
          </div>
        )}
      </div>

      {/* VUE DESKTOP : Tableau */}
      <div className="hidden md:block overflow-hidden rounded-md border">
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
