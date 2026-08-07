"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import { FileStack, RotateCcw, CheckSquare } from "lucide-react";
import { regrouperEnFacture } from "@/lib/ford/actions";
import type { CommandeFord, FactureFord } from "@/lib/types/commande-ford";
import { FactureDetailSheet } from "./FactureDetailSheet";

type CommandesFordTableProps = {
  commandes: CommandeFord[];
  factures: FactureFord[];
};

const STATUT_LABELS: Record<string, string> = {
  tous: "Tous les statuts",
  en_attente: "En attente",
  facturee: "Facturée",
};

export function CommandesFordTable({
  commandes,
  factures,
}: CommandesFordTableProps) {
  const router = useRouter();
  const [clientFiltre, setClientFiltre] = useState("tous");
  const [statutFiltre, setStatutFiltre] = useState("tous");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [selection, setSelection] = useState<Record<string, boolean>>({});
  const [isPending, startTransition] = useTransition();
  const [dialogRegroupementOuvert, setDialogRegroupementOuvert] =
    useState(false);
  const [factureSelectionnee, setFactureSelectionnee] =
    useState<FactureFord | null>(null);
  const [sheetFactureOuvert, setSheetFactureOuvert] = useState(false);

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

  const commandesSelectionnables = commandesFiltrees.filter(
    (c) => c.statut === "en_attente",
  );
  const toutEstSelectionne =
    commandesSelectionnables.length > 0 &&
    commandesSelectionnables.every((c) => selection[c.id]);

  const commandesSelectionnees = commandes.filter((c) => selection[c.id]);
  const clientIdsSelection = new Set(
    commandesSelectionnees.map((c) => c.clientId),
  );
  const selectionValide =
    commandesSelectionnees.length > 0 &&
    clientIdsSelection.size === 1 &&
    commandesSelectionnees.every((c) => c.statut === "en_attente");
  const montantSelection = commandesSelectionnees.reduce(
    (s, c) => s + c.total,
    0,
  );

  function handleToggleTout() {
    setSelection((prev) => {
      const copie = { ...prev };
      for (const c of commandesSelectionnables) {
        copie[c.id] = !toutEstSelectionne;
      }
      return copie;
    });
  }

  function handleReinitialiserFiltres() {
    setClientFiltre("tous");
    setStatutFiltre("tous");
    setDateDebut("");
    setDateFin("");
  }

  function handleConfirmerRegroupement() {
    const ids = commandesSelectionnees.map((c) => c.id);
    startTransition(async () => {
      const resultat = await regrouperEnFacture(ids);
      if (resultat.success) {
        toast.success(
          `Facture créée avec succès (${resultat.montantTotal?.toFixed(2)} €).`,
        );
        setSelection({});
        setDialogRegroupementOuvert(false);
        router.refresh();
      } else {
        toast.error(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Commandes */}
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
                    : clientsDisponibles.find(
                        ([id]) => id === clientFiltre,
                      )?.[1]}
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
            onClick={handleToggleTout}
            disabled={commandesSelectionnables.length === 0}
          >
            <CheckSquare className="size-4" />
            {toutEstSelectionne ? "Tout désélectionner" : "Tout sélectionner"}
          </Button>

          <AlertDialog
            open={dialogRegroupementOuvert}
            onOpenChange={setDialogRegroupementOuvert}
          >
            <AlertDialogTrigger
              render={
                <Button className="ml-auto" disabled={!selectionValide} />
              }
            >
              <FileStack className="size-4" />
              Regrouper en facture ({commandesSelectionnees.length})
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Créer une facture groupée ?</AlertDialogTitle>
                <AlertDialogDescription>
                  {commandesSelectionnees.length} commande
                  {commandesSelectionnees.length > 1 ? "s" : ""} seront
                  regroupées en une facture de{" "}
                  <strong>{montantSelection.toFixed(2)} €</strong>. Cette action
                  marquera ces commandes comme facturées.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction
                  disabled={isPending}
                  onClick={(e) => {
                    e.preventDefault();
                    handleConfirmerRegroupement();
                  }}
                >
                  {isPending && <Spinner className="size-4" />}
                  Confirmer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <p className="mb-2 text-sm text-muted-foreground">
          {commandesFiltrees.length} résultat
          {commandesFiltrees.length !== 1 ? "s" : ""} ·{" "}
          {commandesSelectionnees.length} sélectionné
          {commandesSelectionnees.length !== 1 ? "s" : ""}
        </p>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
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
                  <TableRow key={c.id}>
                    <TableCell>
                      <Checkbox
                        checked={!!selection[c.id]}
                        disabled={c.statut !== "en_attente"}
                        onCheckedChange={(checked) =>
                          setSelection((prev) => ({
                            ...prev,
                            [c.id]: !!checked,
                          }))
                        }
                      />
                    </TableCell>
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
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Aucune commande ne correspond à ces filtres.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Historique des factures */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Historique des factures</h2>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Période</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Créée le</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {factures.length > 0 ? (
                factures.map((f) => (
                  <TableRow
                    key={f.id}
                    className="cursor-pointer"
                    onClick={() => {
                      setFactureSelectionnee(f);
                      setSheetFactureOuvert(true);
                    }}
                  >
                    <TableCell>{f.periode}</TableCell>
                    <TableCell>
                      {f.numeroClient}
                      {f.nomSociete && (
                        <span className="text-muted-foreground">
                          {" "}
                          - {f.nomSociete}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>{f.montantTotal.toFixed(2)} €</TableCell>
                    <TableCell>
                      {new Date(f.createdAt).toLocaleDateString("fr-FR")}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Aucune facture pour l&apos;instant.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      <FactureDetailSheet
        facture={factureSelectionnee}
        commandes={commandes}
        open={sheetFactureOuvert}
        onOpenChange={setSheetFactureOuvert}
      />
    </div>
  );
}
