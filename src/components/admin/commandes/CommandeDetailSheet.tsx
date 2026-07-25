"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
  if (!commande) return null;

  const config = statutConfig[commande.statut];

  return (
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
        </div>
      </SheetContent>
    </Sheet>
  );
}
