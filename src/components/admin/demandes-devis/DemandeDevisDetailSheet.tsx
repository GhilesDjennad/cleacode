"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Image as ImageIcon, ExternalLink } from "lucide-react";
import { genererUrlPhotoDevis, envoyerDevis } from "@/lib/devis/actions";
import type { DemandeDevis } from "@/lib/types/demande-devis";

const statutConfig: Record<
  DemandeDevis["statut"],
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  nouvelle: { label: "Nouvelle", variant: "secondary" },
  devis_envoye: { label: "Devis envoyé", variant: "outline" },
  payee: { label: "Payée", variant: "default" },
  refusee: { label: "Refusée", variant: "destructive" },
  prete: { label: "Prête", variant: "outline" },
};

type DemandeDevisDetailSheetProps = {
  demande: DemandeDevis | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DemandeDevisDetailSheet({
  demande,
  open,
  onOpenChange,
}: DemandeDevisDetailSheetProps) {
  const router = useRouter();
  const [montant, setMontant] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!demande) return null;

  const config = statutConfig[demande.statut];

  async function handleVoirPhoto(chemin: string) {
    const nouvelOnglet = window.open("", "_blank");
    const resultat = await genererUrlPhotoDevis(chemin);
    if (resultat.success && nouvelOnglet) {
      nouvelOnglet.location.href = resultat.url;
    } else {
      nouvelOnglet?.close();
      toast.error("Impossible d'ouvrir la photo.");
    }
  }

  function handleEnvoyerDevis() {
    setErreur(null);
    const montantNombre = Number(montant);
    if (!montant.trim() || isNaN(montantNombre) || montantNombre <= 0) {
      setErreur("Merci de saisir un montant valide.");
      return;
    }

    startTransition(async () => {
      const resultat = await envoyerDevis(demande!.id, montantNombre);
      if (resultat.success) {
        toast.success(resultat.message ?? "Devis envoyé avec succès.");
        onOpenChange(false);
        router.refresh();
      } else {
        setErreur(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {demande.prenom} {demande.nom}
            <Badge variant={config.variant}>{config.label}</Badge>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4">
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-muted-foreground">
              Coordonnées
            </h3>
            <p className="text-sm">{demande.email}</p>
            <p className="text-sm">{demande.telephone}</p>
          </div>

          <Separator />

          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-muted-foreground">
              Photos de la clé
            </h3>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleVoirPhoto(demande.photoFacePath)}
              >
                <ImageIcon className="size-3.5" />
                Photo de face
                <ExternalLink className="size-3" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleVoirPhoto(demande.photoCotePath)}
              >
                <ImageIcon className="size-3.5" />
                Photo de côté
                <ExternalLink className="size-3" />
              </Button>
            </div>
          </div>

          {demande.montantDevis && (
            <>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-semibold">Montant du devis</span>
                <span className="text-xl font-bold text-primary">
                  {demande.montantDevis.toFixed(2)} €
                </span>
              </div>
            </>
          )}
        </div>

        {demande.statut === "nouvelle" && (
          <div className="flex flex-col gap-2 border-t p-4">
            <Label htmlFor="montant">Montant du devis (€)</Label>
            <Input
              id="montant"
              type="number"
              step="0.01"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
            />
            {erreur && <p className="text-xs text-destructive">{erreur}</p>}
            <Button onClick={handleEnvoyerDevis} disabled={isPending}>
              {isPending && <Spinner className="size-4" />}
              Envoyer le devis
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
