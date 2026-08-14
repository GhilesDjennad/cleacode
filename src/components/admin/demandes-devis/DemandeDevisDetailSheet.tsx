"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "motion/react";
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
  RotateCcw,
  FileQuestion,
  Send,
  X,
  Check,
} from "lucide-react";
import {
  genererUrlPhotoDevis,
  envoyerDevis,
  marquerDevisPret,
  rembourserDevis,
} from "@/lib/devis/actions";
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
  remboursee: { label: "Remboursée", variant: "destructive" },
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

  const [dialogRemboursementOuvert, setDialogRemboursementOuvert] =
    useState(false);
  const [montantRemboursement, setMontantRemboursement] = useState("");
  const [erreurRemboursement, setErreurRemboursement] = useState<string | null>(
    null,
  );

  if (!demande) return null;

  const config = statutConfig[demande.statut];
  const dejaRembourse = demande.montantRembourse ?? 0;
  const resteRemboursable = (demande.montantDevis ?? 0) - dejaRembourse;

  const peutMarquerPret = demande.statut === "payee";
  const peutRembourser =
    (demande.statut === "payee" || demande.statut === "prete") &&
    resteRemboursable > 0;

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

  function handleMarquerPret() {
    startTransition(async () => {
      const resultat = await marquerDevisPret(demande!.id);
      if (resultat.success) {
        toast.success(resultat.message ?? "Demande marquée comme prête.");
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

  function ouvrirDialogRemboursement() {
    setMontantRemboursement(resteRemboursable.toFixed(2));
    setErreurRemboursement(null);
    setDialogRemboursementOuvert(true);
  }

  function handleConfirmerRemboursement() {
    setErreurRemboursement(null);
    const montantNombre = Number(montantRemboursement);
    if (
      !montantRemboursement.trim() ||
      isNaN(montantNombre) ||
      montantNombre <= 0 ||
      montantNombre > resteRemboursable
    ) {
      setErreurRemboursement(
        `Montant invalide (maximum : ${resteRemboursable.toFixed(2)} €).`,
      );
      return;
    }

    startTransition(async () => {
      const resultat = await rembourserDevis(demande!.id, montantNombre);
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
        setErreurRemboursement(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="flex w-full flex-col sm:max-w-xl"
          showCloseButton={false}
        >
          <SheetHeader className="bg-primary py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
                <FileQuestion className="size-5 text-primary-foreground" />
              </div>
              <div className="flex min-w-0 flex-col">
                <p className="text-sm text-primary-foreground/80">
                  Demande de devis
                </p>
                <SheetTitle className="truncate text-primary-foreground">
                  {demande.prenom} {demande.nom}
                </SheetTitle>
              </div>
            </div>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4">
            <div className="flex items-center justify-between pt-4">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Statut
              </h3>
              <Badge variant={config.variant}>{config.label}</Badge>
            </div>

            <Separator />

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
              <div className="flex flex-col gap-2 sm:flex-row">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="sm:w-auto"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full cursor-pointer sm:w-auto"
                    onClick={() => handleVoirPhoto(demande.photoFacePath)}
                  >
                    <ImageIcon className="size-3.5" />
                    Photo de face
                    <ExternalLink className="size-3" />
                  </Button>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="sm:w-auto"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full cursor-pointer sm:w-auto"
                    onClick={() => handleVoirPhoto(demande.photoCotePath)}
                  >
                    <ImageIcon className="size-3.5" />
                    Photo de côté
                    <ExternalLink className="size-3" />
                  </Button>
                </motion.div>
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
                {dejaRembourse > 0 && (
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Déjà remboursé</span>
                    <span>{dejaRembourse.toFixed(2)} €</span>
                  </div>
                )}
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
              <motion.div
                whileHover={!isPending ? { scale: 1.02 } : undefined}
                whileTap={!isPending ? { scale: 0.98 } : undefined}
              >
                <Button
                  className="w-full cursor-pointer"
                  onClick={handleEnvoyerDevis}
                  disabled={isPending}
                >
                  {isPending ? (
                    <Spinner className="size-4" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  Envoyer le devis
                </Button>
              </motion.div>
            </div>
          )}

          {(peutMarquerPret || peutRembourser) && (
            <div className="flex flex-col gap-2 border-t p-4">
              {peutMarquerPret && (
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90"
                      />
                    }
                  >
                    <CheckCircle2 className="size-4" />
                    Marquer comme prête
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Marquer cette demande comme prête ?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Un email sera automatiquement envoyé à{" "}
                        <strong>
                          {demande.prenom} {demande.nom}
                        </strong>{" "}
                        pour l&apos;informer que sa clé est prête.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <motion.div
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <AlertDialogCancel className="cursor-pointer">
                          <X className="size-4" />
                          Annuler
                        </AlertDialogCancel>
                      </motion.div>
                      <motion.div
                        whileHover={!isPending ? { scale: 1.03 } : undefined}
                        whileTap={!isPending ? { scale: 0.97 } : undefined}
                      >
                        <AlertDialogAction
                          className="cursor-pointer"
                          disabled={isPending}
                          onClick={(e) => {
                            e.preventDefault();
                            handleMarquerPret();
                          }}
                        >
                          {isPending ? (
                            <Spinner className="size-4" />
                          ) : (
                            <Check className="size-4" />
                          )}
                          Confirmer
                        </AlertDialogAction>
                      </motion.div>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}

              {peutRembourser && (
                <motion.div
                  whileHover={!isPending ? { scale: 1.02 } : undefined}
                  whileTap={!isPending ? { scale: 0.98 } : undefined}
                >
                  <Button
                    variant="outline"
                    className="w-full cursor-pointer"
                    onClick={ouvrirDialogRemboursement}
                  >
                    <RotateCcw className="size-4" />
                    Rembourser
                  </Button>
                </motion.div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Dialog
        open={dialogRemboursementOuvert}
        onOpenChange={setDialogRemboursementOuvert}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rembourser cette demande</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Montant maximum remboursable :{" "}
              <strong>{resteRemboursable.toFixed(2)} €</strong>
            </p>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="montantRemboursement">
                Montant à rembourser (€)
              </Label>
              <Input
                id="montantRemboursement"
                type="number"
                step="0.01"
                value={montantRemboursement}
                onChange={(e) => setMontantRemboursement(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Laissez le montant maximum pour un remboursement total.
              </p>
            </div>
            {erreurRemboursement && (
              <p className="text-xs text-destructive">{erreurRemboursement}</p>
            )}
          </div>

          <DialogFooter>
            <motion.div
              whileHover={!isPending ? { scale: 1.03 } : undefined}
              whileTap={!isPending ? { scale: 0.97 } : undefined}
            >
              <Button
                variant="outline"
                className="cursor-pointer"
                onClick={() => setDialogRemboursementOuvert(false)}
                disabled={isPending}
              >
                <X className="size-4" />
                Annuler
              </Button>
            </motion.div>
            <motion.div
              whileHover={!isPending ? { scale: 1.03 } : undefined}
              whileTap={!isPending ? { scale: 0.97 } : undefined}
            >
              <Button
                className="cursor-pointer"
                onClick={handleConfirmerRemboursement}
                disabled={isPending}
              >
                {isPending ? (
                  <Spinner className="size-4" />
                ) : (
                  <Check className="size-4" />
                )}
                Confirmer le remboursement
              </Button>
            </motion.div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
