"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { CheckCircle2, RotateCcw } from "lucide-react";
import {
  marquerCommandePrete,
  rembourserCommande,
} from "@/lib/commandes/actions";
import { createClient } from "@/lib/supabase/client";
import type { Commande, Remboursement } from "@/lib/types/commande";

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
  remboursee: { label: "Remboursée", variant: "destructive" },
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

  const [remboursements, setRemboursements] = useState<Remboursement[]>([]);
  const [dialogRemboursementOuvert, setDialogRemboursementOuvert] =
    useState(false);
  const [selection, setSelection] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open || !commande) return;

    const supabase = createClient();
    supabase
      .from("remboursements")
      .select("id, montant, lignes_remboursees, created_at")
      .eq("commande_id", commande.id)
      .then(({ data }) => {
        setRemboursements(
          (data ?? []).map((r) => ({
            id: r.id,
            montant: r.montant,
            lignesRemboursees: r.lignes_remboursees,
            createdAt: r.created_at,
          })),
        );
      });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- réinitialise la sélection à chaque ouverture du Sheet, nécessaire pour éviter qu'une sélection oubliée d'une commande précédente réapparaisse
    setSelection({});
  }, [open, commande]);

  if (!commande) return null;

  const config = statutConfig[commande.statut];

  const ligneIdsDejaRembourses = new Set(
    remboursements.flatMap((r) => r.lignesRemboursees),
  );
  const montantDejaRembourse = remboursements.reduce(
    (somme, r) => somme + r.montant,
    0,
  );
  const lignesRemboursables = commande.lignes.filter(
    (l) => !ligneIdsDejaRembourses.has(l.id),
  );
  const montantSelection = commande.lignes
    .filter((l) => selection[l.id])
    .reduce((somme, l) => somme + l.prix * l.quantite, 0);
  const auMoinsUneSelection = Object.values(selection).some(Boolean);

  const peutRembourser =
    (commande.statut === "payee" || commande.statut === "prete") &&
    lignesRemboursables.length > 0;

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

  function handleConfirmerRemboursement() {
    if (!commande) return;
    const ligneIds = Object.keys(selection).filter((id) => selection[id]);
    startTransition(async () => {
      const resultat = await rembourserCommande(commande.id, ligneIds);
      if (resultat.success) {
        toast.success(
          resultat.remboursementTotal
            ? `Remboursement total effectué (${resultat.montant?.toFixed(2)} €).`
            : `Remboursement partiel effectué (${resultat.montant?.toFixed(2)} €).`,
        );
        setDialogRemboursementOuvert(false);
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(resultat.message ?? "Une erreur est survenue.");
      }
    });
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
                {commande.lignes.map((ligne) => {
                  const dejaRembourse = ligneIdsDejaRembourses.has(ligne.id);
                  return (
                    <div
                      key={ligne.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <div>
                        <p
                          className={
                            dejaRembourse
                              ? "font-medium text-muted-foreground line-through"
                              : "font-medium"
                          }
                        >
                          {ligne.libelle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Qté {ligne.quantite}
                          {dejaRembourse && " · Remboursé"}
                        </p>
                      </div>
                      <span
                        className={
                          dejaRembourse
                            ? "font-semibold text-muted-foreground line-through"
                            : "font-semibold"
                        }
                      >
                        {(ligne.prix * ligne.quantite).toFixed(2)} €
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-primary">
                {commande.total.toFixed(2)} €
              </span>
            </div>

            {montantDejaRembourse > 0 && (
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Déjà remboursé</span>
                <span>{montantDejaRembourse.toFixed(2)} €</span>
              </div>
            )}

            <Separator />

            {/* Infos techniques */}
            <div className="flex flex-col gap-1 text-xs text-muted-foreground">
              <p>ID commande : {commande.id}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 border-t p-4">
            {commande.statut === "payee" && (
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
            )}

            {peutRembourser && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setDialogRemboursementOuvert(true)}
              >
                <RotateCcw className="size-4" />
                Rembourser
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Dialog de sélection pour le remboursement */}
      <Dialog
        open={dialogRemboursementOuvert}
        onOpenChange={setDialogRemboursementOuvert}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sélectionner les articles à rembourser</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            {lignesRemboursables.map((ligne) => (
              <label
                key={ligne.id}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={!!selection[ligne.id]}
                    onCheckedChange={(checked) =>
                      setSelection((prev) => ({
                        ...prev,
                        [ligne.id]: !!checked,
                      }))
                    }
                  />
                  <span>
                    {ligne.libelle} × {ligne.quantite}
                  </span>
                </div>
                <span className="font-medium">
                  {(ligne.prix * ligne.quantite).toFixed(2)} €
                </span>
              </label>
            ))}
          </div>

          <Separator />

          <div className="flex items-center justify-between font-semibold">
            <span>Montant à rembourser</span>
            <span className="text-primary">
              {montantSelection.toFixed(2)} €
            </span>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogRemboursementOuvert(false)}
              disabled={isPending}
            >
              Annuler
            </Button>
            <Button
              disabled={!auMoinsUneSelection || isPending}
              onClick={handleConfirmerRemboursement}
            >
              {isPending && <Spinner className="size-4" />}
              Confirmer le remboursement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
