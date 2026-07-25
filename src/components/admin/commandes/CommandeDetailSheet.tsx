"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Download, Eye } from "lucide-react";
import { genererUrlFacture } from "@/lib/commandes/actions";
import type { Commande } from "@/lib/types/commande";

const statutConfig: Record<
  Commande["statut"],
  { label: string; variant: "default" | "secondary" | "destructive" }
> = {
  en_attente: { label: "En attente", variant: "secondary" },
  payee: { label: "Payée", variant: "default" },
  annulee: { label: "Annulée", variant: "destructive" },
};

type CommandeDetailSheetProps = {
  commande: Commande | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CommandeDetailSheet({
  commande,
  open,
  onOpenChange,
}: CommandeDetailSheetProps) {
  const [dialogFactureOuvert, setDialogFactureOuvert] = useState(false);
  const [urlFacture, setUrlFacture] = useState<string | null>(null);
  const [chargementTelechargement, setChargementTelechargement] =
    useState(false);
  const [chargementVisualisation, setChargementVisualisation] = useState(false);

  if (!commande) return null;

  const config = statutConfig[commande.statut];

  async function handleTelecharger() {
    if (!commande?.facturePath) return;
    setChargementTelechargement(true);
    try {
      const url = await genererUrlFacture(commande.facturePath, true);
      window.location.href = url;
    } catch {
      alert("Impossible de télécharger la facture pour le moment.");
    } finally {
      setChargementTelechargement(false);
    }
  }

  async function handleVisualiser() {
    if (!commande?.facturePath) return;
    setChargementVisualisation(true);
    try {
      const url = await genererUrlFacture(commande.facturePath, false);
      setUrlFacture(url);
      setDialogFactureOuvert(true);
    } catch {
      alert("Impossible d'afficher la facture pour le moment.");
    } finally {
      setChargementVisualisation(false);
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="flex w-full flex-col sm:max-w-xl">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              Commande du{" "}
              {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
              <Badge variant={config.variant}>{config.label}</Badge>
            </SheetTitle>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4">
            {/* Coordonnées */}
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Coordonnées
              </h3>
              <p className="text-sm">
                {commande.prenom} {commande.nom}
              </p>
              <p className="text-sm">{commande.email}</p>
              <p className="text-sm">{commande.telephone}</p>
            </div>

            <Separator />

            {/* Adresse */}
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Adresse
              </h3>
              <p className="text-sm">{commande.rue}</p>
              <p className="text-sm">
                {commande.codePostal} {commande.ville}
              </p>
            </div>

            <Separator />

            {/* Articles */}
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Articles commandés
              </h3>
              <div className="flex flex-col gap-2">
                {commande.lignes.map((ligne, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-medium">
                        {ligne.marquePrincipale} {ligne.modele}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Réf. {ligne.reference} — Qté {ligne.quantite}
                      </p>
                    </div>
                    <span className="font-semibold">
                      {(ligne.prix * ligne.quantite).toFixed(2)} €
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-primary">
                {commande.total.toFixed(2)} €
              </span>
            </div>

            <Separator />

            {/* Infos techniques */}
            <div className="flex flex-col gap-1 text-xs text-muted-foreground">
              <p>ID commande : {commande.id}</p>
            </div>

            {/* Facture */}
            {commande.statut === "payee" && commande.facturePath && (
              <>
                <Separator />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={handleTelecharger}
                    disabled={chargementTelechargement}
                  >
                    {chargementTelechargement ? (
                      <Spinner className="size-4" />
                    ) : (
                      <Download className="size-4" />
                    )}
                    Télécharger
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={handleVisualiser}
                    disabled={chargementVisualisation}
                  >
                    {chargementVisualisation ? (
                      <Spinner className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                    Visualiser
                  </Button>
                </div>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={dialogFactureOuvert} onOpenChange={setDialogFactureOuvert}>
        <DialogContent className="flex h-[90vh] max-w-3xl flex-col p-0">
          <DialogHeader className="border-b p-4">
            <DialogTitle>
              Facture — Commande du{" "}
              {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto">
            {urlFacture && (
              <iframe
                src={urlFacture}
                className="h-full w-full"
                title="Facture"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
