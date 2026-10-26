"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Car,
  FileStack,
  X,
  Maximize2,
  Minimize2,
  ArrowUpRight,
} from "lucide-react";
import type { CommandeFord, FactureFord } from "@/lib/types/commande-ford";

type FactureDetailSheetProps = {
  facture: FactureFord | null;
  commandes: CommandeFord[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function FactureDetailSheet({
  facture,
  commandes,
  open,
  onOpenChange,
}: FactureDetailSheetProps) {
  const router = useRouter();
  const [elargi, setElargi] = useState(false);

  if (!facture) return null;

  const commandesLiees = commandes
    .filter((c) => c.factureId === facture.id)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );

  function handleVoirClient() {
    onOpenChange(false);
    // Ajustez le nom du paramètre ci-dessous selon le filtre réel utilisé par ClientsTable
    router.push(
      `/admin/clients?recherche=${encodeURIComponent(facture!.numeroClient)}`,
    );
  }

  const infoClient = (
    <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/50 p-3">
      <div className="flex min-w-0 flex-col">
        <p className="truncate text-sm font-medium">
          {facture.nomSociete || `Client ${facture.numeroClient}`}
        </p>
        <p className="text-xs text-muted-foreground">
          N° client {facture.numeroClient}
        </p>
      </div>
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 cursor-pointer"
          onClick={handleVoirClient}
        >
          Voir la fiche client
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Button>
      </motion.div>
    </div>
  );

  const listeCommandes = (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-muted-foreground">
        Commandes de cette facture
      </h3>

      {commandesLiees.length > 0 ? (
        commandesLiees.map((commande) => (
          <div
            key={commande.id}
            className="flex flex-col gap-3 rounded-lg border p-3"
          >
            <p className="text-xs font-medium text-muted-foreground">
              Commande du{" "}
              {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
            </p>

            <div className="flex flex-col gap-3">
              {commande.lignes.map((ligne, i) => (
                <div
                  key={`${ligne.cleFordId}-${i}`}
                  className="flex items-center gap-3"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                    <Car
                      className="size-5 text-muted-foreground/40"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{ligne.referenceCleacode}</p>
                      <p className="text-xs text-muted-foreground">
                        {ligne.quantite} × {ligne.prix.toFixed(2)} €
                      </p>
                    </div>
                    <span className="font-semibold">
                      {(ligne.prix * ligne.quantite).toFixed(2)} €
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sous-total commande</span>
              <span className="font-medium">{commande.total.toFixed(2)} €</span>
            </div>
          </div>
        ))
      ) : (
        <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          Aucune commande n&apos;est associée à cette facture.
        </div>
      )}
    </div>
  );

  const recapitulatif = (
    <div className="flex flex-col gap-4 rounded-lg border bg-muted/50 p-4">
      {" "}
      <h3 className="text-sm font-semibold text-muted-foreground">
        Récapitulatif
      </h3>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Période</span>
        <span className="font-medium">{facture.periode}</span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Commandes</span>
        <span className="font-medium">{commandesLiees.length}</span>
      </div>
      <Separator />
      <div className="flex items-center justify-between">
        <span className="font-semibold">Total de la facture</span>
        <span className="text-xl font-bold text-primary">
          {facture.montantTotal.toFixed(2)} €
        </span>
      </div>
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={`flex w-full flex-col sm:!max-w-xl ${elargi ? "md:!max-w-6xl" : ""}`}
        showCloseButton={false}
      >
        <SheetHeader className="flex-row items-center justify-between bg-primary py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
              <FileStack
                className="size-5 text-primary-foreground"
                aria-hidden="true"
              />
            </div>
            <div className="flex min-w-0 flex-col">
              <SheetTitle className="truncate text-primary-foreground">
                {facture.nomSociete || `Client ${facture.numeroClient}`}
              </SheetTitle>
              <p className="truncate text-sm text-primary-foreground/80">
                N° client {facture.numeroClient} · {facture.periode}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setElargi((v) => !v)}
              className="hidden cursor-pointer items-center justify-center rounded-md p-2 text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground md:flex"
              aria-label={elargi ? "Réduire" : "Agrandir"}
            >
              {elargi ? (
                <Minimize2 className="size-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="size-4" aria-hidden="true" />
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onOpenChange(false)}
              className="flex cursor-pointer items-center justify-center rounded-md p-2 text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
              aria-label="Fermer"
            >
              <X className="size-4" aria-hidden="true" />
            </motion.button>
          </div>
        </SheetHeader>

        {!elargi ? (
          // Mode normal
          <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
            {infoClient}
            {listeCommandes}
            <Separator />
            <div className="flex items-center justify-between">
              <span className="font-semibold">Total de la facture</span>
              <span className="text-xl font-bold text-primary">
                {facture.montantTotal.toFixed(2)} €
              </span>
            </div>
          </div>
        ) : (
          // Mode élargi — 2 colonnes
          <div className="flex flex-1 overflow-hidden">
            <div className="flex w-full flex-col gap-4 overflow-y-auto px-4 py-4 md:w-1/2">
              {infoClient}
              {listeCommandes}
            </div>

            <Separator orientation="vertical" className="hidden md:block" />

            <div className="hidden w-1/2 flex-col gap-4 overflow-y-auto px-4 py-4 md:flex">
              {recapitulatif}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
