"use client";

import { useState, useEffect, useTransition } from "react";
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
import {
  CheckCircle2,
  RotateCcw,
  Minus,
  Plus,
  FileText,
  ExternalLink,
  Package,
  X,
  Check,
} from "lucide-react";
import {
  marquerCommandePrete,
  rembourserCommande,
  genererUrlJustificatif,
} from "@/lib/commandes/actions";
import { createClient } from "@/lib/supabase/client";
import { DOSSIER_ALTERNATIF } from "@/lib/catalogue/dossierAlternatif";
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

const LABEL_PAR_DOC_ID = Object.fromEntries(
  DOSSIER_ALTERNATIF.map((doc) => [doc.id, doc.label]),
);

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
  const [selection, setSelection] = useState<Record<string, number>>({});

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

  // Quantité déjà remboursée, par ligne, à travers tout l'historique
  const quantiteDejaRembourseeParLigne: Record<string, number> = {};
  for (const r of remboursements) {
    for (const lr of r.lignesRemboursees) {
      quantiteDejaRembourseeParLigne[lr.ligneId] =
        (quantiteDejaRembourseeParLigne[lr.ligneId] ?? 0) + lr.quantite;
    }
  }

  const montantDejaRembourse = remboursements.reduce(
    (somme, r) => somme + r.montant,
    0,
  );

  const lignesRemboursables = commande.lignes.filter((l) => {
    const dejaRembourse = quantiteDejaRembourseeParLigne[l.id] ?? 0;
    return dejaRembourse < l.quantite;
  });

  const montantSelection = commande.lignes.reduce((somme, l) => {
    const quantiteSelectionnee = selection[l.id] ?? 0;
    return somme + l.prix * quantiteSelectionnee;
  }, 0);

  const auMoinsUneSelection = Object.values(selection).some((q) => q > 0);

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
    const selections = Object.entries(selection)
      .filter(([, quantite]) => quantite > 0)
      .map(([ligneId, quantite]) => ({ ligneId, quantite }));

    startTransition(async () => {
      const resultat = await rembourserCommande(commande.id, selections);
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

  async function handleVoirDocument(chemin: string) {
    const nouvelOnglet = window.open("", "_blank");
    const resultat = await genererUrlJustificatif(chemin);
    if (resultat.success && nouvelOnglet) {
      nouvelOnglet.location.href = resultat.url;
    } else {
      nouvelOnglet?.close();
      toast.error("Impossible d'ouvrir le document.");
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="flex w-full flex-col sm:max-w-2xl"
          showCloseButton={false}
        >
          <SheetHeader className="bg-primary py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
                <Package className="size-5 text-primary-foreground" />
              </div>
              <div className="flex min-w-0 flex-col">
                <SheetTitle className="truncate text-primary-foreground">
                  Commande du{" "}
                  {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
                </SheetTitle>
                <p className="truncate text-sm text-primary-foreground/80">
                  {commande.prenom} {commande.nom}
                </p>
              </div>
            </div>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4">
            {/* Statut */}
            <div className="flex items-center justify-between pt-4">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Statut
              </h3>
              <Badge variant={config.variant}>{config.label}</Badge>
            </div>

            <Separator />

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
              <div className="flex flex-col gap-3">
                {commande.lignes.map((ligne) => {
                  const dejaRembourse =
                    quantiteDejaRembourseeParLigne[ligne.id] ?? 0;
                  const totalementRembourse = dejaRembourse >= ligne.quantite;
                  const partiellementRembourse =
                    dejaRembourse > 0 && !totalementRembourse;

                  return (
                    <div key={ligne.id} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-sm">
                        <div>
                          <p
                            className={
                              totalementRembourse
                                ? "font-medium text-muted-foreground line-through"
                                : "font-medium"
                            }
                          >
                            {ligne.libelle}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qté {ligne.quantite}
                            {totalementRembourse && " · Remboursé"}
                            {partiellementRembourse &&
                              ` · ${dejaRembourse}/${ligne.quantite} remboursé(s)`}
                          </p>
                        </div>
                        <span
                          className={
                            totalementRembourse
                              ? "font-semibold text-muted-foreground line-through"
                              : "font-semibold"
                          }
                        >
                          {(ligne.prix * ligne.quantite).toFixed(2)} €
                        </span>
                      </div>

                      {/* Documents fournis, uniquement pour les clés qui en ont */}
                      {ligne.type === "cle" && ligne.justificatifs && (
                        <div className="flex flex-col gap-1.5 rounded-md border bg-muted/30 p-3">
                          {ligne.justificatifs.numeroCle && (
                            <p className="text-xs text-muted-foreground">
                              N° de clé :{" "}
                              <span className="font-medium text-foreground">
                                {ligne.justificatifs.numeroCle}
                              </span>
                            </p>
                          )}

                          {ligne.justificatifs.fichierCartePath && (
                            <motion.div
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-auto w-full cursor-pointer justify-start whitespace-normal px-4 py-2.5 text-left leading-snug"
                                onClick={() =>
                                  handleVoirDocument(
                                    ligne.justificatifs!.fichierCartePath!,
                                  )
                                }
                              >
                                <FileText className="size-3.5 shrink-0" />
                                Carte de propriété
                                <ExternalLink className="size-3 shrink-0" />
                              </Button>
                            </motion.div>
                          )}

                          {ligne.justificatifs.fichiersPaths &&
                            Object.entries(
                              ligne.justificatifs.fichiersPaths,
                            ).map(([docId, chemin]) => (
                              <motion.div
                                key={docId}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-auto w-full cursor-pointer justify-start whitespace-normal px-4 py-2.5 text-left leading-snug"
                                  onClick={() => handleVoirDocument(chemin)}
                                >
                                  <FileText className="size-3.5 shrink-0" />
                                  {LABEL_PAR_DOC_ID[docId] ?? docId}
                                  <ExternalLink className="size-3 shrink-0" />
                                </Button>
                              </motion.div>
                            ))}
                        </div>
                      )}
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
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 border-t p-4">
            {commande.statut === "payee" && (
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
                          handleMarquerPrete();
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
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  variant="outline"
                  className="w-full cursor-pointer"
                  onClick={() => setDialogRemboursementOuvert(true)}
                >
                  <RotateCcw className="size-4" />
                  Rembourser
                </Button>
              </motion.div>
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
            <DialogTitle>Sélectionner les quantités à rembourser</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            {lignesRemboursables.map((ligne) => {
              const dejaRembourse =
                quantiteDejaRembourseeParLigne[ligne.id] ?? 0;
              const quantiteRestante = ligne.quantite - dejaRembourse;
              const quantiteSelectionnee = selection[ligne.id] ?? 0;

              return (
                <div
                  key={ligne.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex flex-col">
                    <span className="font-medium">{ligne.libelle}</span>
                    <span className="text-xs text-muted-foreground">
                      {quantiteRestante} disponible
                      {quantiteRestante > 1 ? "s" : ""} au remboursement
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <motion.div
                      whileHover={
                        quantiteSelectionnee > 0 ? { scale: 1.1 } : undefined
                      }
                      whileTap={
                        quantiteSelectionnee > 0 ? { scale: 0.9 } : undefined
                      }
                    >
                      <Button
                        variant="outline"
                        size="icon-sm"
                        className="cursor-pointer"
                        onClick={() =>
                          setSelection((prev) => ({
                            ...prev,
                            [ligne.id]: Math.max(0, (prev[ligne.id] ?? 0) - 1),
                          }))
                        }
                        disabled={quantiteSelectionnee <= 0}
                      >
                        <Minus className="size-3" />
                      </Button>
                    </motion.div>
                    <span className="w-6 text-center">
                      {quantiteSelectionnee}
                    </span>
                    <motion.div
                      whileHover={
                        quantiteSelectionnee < quantiteRestante
                          ? { scale: 1.1 }
                          : undefined
                      }
                      whileTap={
                        quantiteSelectionnee < quantiteRestante
                          ? { scale: 0.9 }
                          : undefined
                      }
                    >
                      <Button
                        variant="outline"
                        size="icon-sm"
                        className="cursor-pointer"
                        onClick={() =>
                          setSelection((prev) => ({
                            ...prev,
                            [ligne.id]: Math.min(
                              quantiteRestante,
                              (prev[ligne.id] ?? 0) + 1,
                            ),
                          }))
                        }
                        disabled={quantiteSelectionnee >= quantiteRestante}
                      >
                        <Plus className="size-3" />
                      </Button>
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>

          <Separator />

          <div className="flex items-center justify-between font-semibold">
            <span>Montant à rembourser</span>
            <span className="text-primary">
              {montantSelection.toFixed(2)} €
            </span>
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
              whileHover={
                !isPending && auMoinsUneSelection ? { scale: 1.03 } : undefined
              }
              whileTap={
                !isPending && auMoinsUneSelection ? { scale: 0.97 } : undefined
              }
            >
              <Button
                className="cursor-pointer"
                disabled={!auMoinsUneSelection || isPending}
                onClick={handleConfirmerRemboursement}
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
