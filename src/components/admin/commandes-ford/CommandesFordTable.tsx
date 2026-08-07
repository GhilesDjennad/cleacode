"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { FileStack } from "lucide-react";
import { regrouperEnFacture } from "@/lib/ford/actions";
import type { CommandeFord, FactureFord } from "@/lib/types/commande-ford";
import { FactureDetailSheet } from "./FactureDetailSheet";

type CommandesFordTableProps = {
  commandes: CommandeFord[];
  factures: FactureFord[];
};

export function CommandesFordTable({
  commandes,
  factures,
}: CommandesFordTableProps) {
  const router = useRouter();
  const [clientFiltre, setClientFiltre] = useState("tous");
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

  const commandesFiltrees = useMemo(() => {
    return commandes.filter(
      (c) => clientFiltre === "tous" || c.clientId === clientFiltre,
    );
  }, [commandes, clientFiltre]);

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
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Select
            value={clientFiltre}
            onValueChange={(v) => setClientFiltre(v ?? "tous")}
          >
            <SelectTrigger className="w-64">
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
                    Aucune commande FORD.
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
