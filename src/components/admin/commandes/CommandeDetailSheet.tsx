"use client";

import { useTransition } from "react";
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
import { CheckCircle2 } from "lucide-react";
import { marquerCommandePrete } from "@/lib/commandes/actions";
import type { Commande } from "@/lib/types/commande";

const statutConfig: Record<
  Commande["statut"],
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  en_attente: { label: "En attente", variant: "secondary" },
  payee: { label: "Payée", variant: "default" },
  prete: { label: "Prête", variant: "outline" },
  livree: { label: "Livrée", variant: "secondary" },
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
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (!commande) return null;

  const config = statutConfig[commande.statut];

  function handleMarquerPrete() {
    if (!commande) return;
    startTransition(async () => {
      const resultat = await marquerCommandePrete(commande.id);
      if (resultat.success) {
        toast.success(resultat.message ?? "Commande marquée comme prête.");
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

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
              {commande.lignes.map((ligne) => (
                <div
                  key={ligne.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-medium">{ligne.libelle}</p>
                    <p className="text-xs text-muted-foreground">
                      Qté {ligne.quantite}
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

        {/* Action : marquer comme prête */}
        {commande.statut === "payee" && (
          <div className="border-t p-4">
            <AlertDialog>
              <AlertDialogTrigger render={<Button className="w-full" />}>
                <CheckCircle2 className="size-4" />
                Marquer comme prête
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Marquer cette commande comme prête ?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Un email sera automatiquement envoyé à{" "}
                    <strong>
                      {commande.prenom} {commande.nom}
                    </strong>{" "}
                    pour l&apos;informer que sa commande est prête à être
                    récupérée.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    disabled={isPending}
                    onClick={(e) => {
                      e.preventDefault();
                      handleMarquerPrete();
                    }}
                  >
                    {isPending && <Spinner className="size-4" />}
                    Confirmer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
