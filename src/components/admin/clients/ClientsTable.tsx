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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { Plus, RotateCw, RotateCcw } from "lucide-react";
import { columns } from "./columns";
import { inviterClient, toggleClientActif } from "@/lib/clients/actions";
import type { Client } from "@/lib/types/client";

type ClientsTableProps = {
  data: Client[];
};

export function ClientsTable({ data }: ClientsTableProps) {
  const router = useRouter();
  const [recherche, setRecherche] = useState("");
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [actualisationEnCours, startActualisation] = useTransition();

  const [nouveauNumero, setNouveauNumero] = useState("");
  const [nouvelEmail, setNouvelEmail] = useState("");
  const [nouvelleSociete, setNouvelleSociete] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);

  const clientsFiltres = useMemo(() => {
    const r = recherche.toLowerCase();
    return data.filter(
      (c) =>
        r === "" ||
        c.numeroClient.toLowerCase().includes(r) ||
        c.email.toLowerCase().includes(r) ||
        (c.nomSociete ?? "").toLowerCase().includes(r),
    );
  }, [data, recherche]);

  const table = useReactTable({
    data: clientsFiltres,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  function resetFormulaire() {
    setNouveauNumero("");
    setNouvelEmail("");
    setNouvelleSociete("");
    setErreur(null);
  }

  function handleInviter() {
    setErreur(null);

    if (!nouveauNumero.trim() || !nouvelEmail.trim()) {
      setErreur("Le numéro client et l'email sont obligatoires.");
      return;
    }

    startTransition(async () => {
      const resultat = await inviterClient({
        numeroClient: nouveauNumero,
        email: nouvelEmail,
        nomSociete: nouvelleSociete,
      });

      if (resultat.success) {
        toast.success("Invitation envoyée avec succès.");
        setDialogOuvert(false);
        resetFormulaire();
        router.refresh();
      } else {
        setErreur(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

  function handleToggleActif(client: Client, actif: boolean) {
    startTransition(async () => {
      const resultat = await toggleClientActif(client.id, actif);
      if (resultat.success) {
        toast.success(actif ? "Client réactivé." : "Client désactivé.");
        router.refresh();
      } else {
        toast.error("Impossible de mettre à jour ce client.");
      }
    });
  }

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Rechercher (numéro, société, email...)"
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
          onClick={() => setDialogOuvert(true)}
        >
          <Plus className="size-4" />
          Inviter un client
        </Button>
      </div>

      <p className="mb-2 text-sm text-muted-foreground">
        {clientsFiltres.length} client{clientsFiltres.length > 1 ? "s" : ""}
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
                <TableHead className="text-right">Statut</TableHead>
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <Switch
                      checked={row.original.actif}
                      onCheckedChange={(checked) =>
                        handleToggleActif(row.original, checked)
                      }
                      disabled={isPending}
                    />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 1}
                  className="h-24 text-center text-muted-foreground"
                >
                  Aucun client ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOuvert} onOpenChange={setDialogOuvert}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Inviter un nouveau client</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="numero">Numéro client *</Label>
              <Input
                id="numero"
                value={nouveauNumero}
                onChange={(e) => setNouveauNumero(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={nouvelEmail}
                onChange={(e) => setNouvelEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="societe">Nom de la société</Label>
              <Input
                id="societe"
                value={nouvelleSociete}
                onChange={(e) => setNouvelleSociete(e.target.value)}
              />
            </div>
            {erreur && <p className="text-sm text-destructive">{erreur}</p>}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOuvert(false)}
              disabled={isPending}
            >
              Annuler
            </Button>
            <Button onClick={handleInviter} disabled={isPending}>
              {isPending && <Spinner className="size-4" />}
              Envoyer l&apos;invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
