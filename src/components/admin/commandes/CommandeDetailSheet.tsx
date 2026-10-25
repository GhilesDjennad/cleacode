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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
  Maximize2,
  Minimize2,
  History,
} from "lucide-react";
import {
  marquerCommandePrete,
  rembourserCommande,
  genererUrlJustificatif,
} from "@/lib/commandes/actions";
import { createClient } from "@/lib/supabase/client";
import { DOSSIER_ALTERNATIF } from "@/lib/catalogue/dossierAlternatif";
import type {
  Commande,
  LigneCommande,
  Remboursement,
} from "@/lib/types/commande";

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

type CarteArticleProps = {
  ligne: LigneCommande;
  dejaRembourse: number;
  onVoirDocument: (chemin: string) => void;
};

function CarteArticle({
  ligne,
  dejaRembourse,
  onVoirDocument,
}: CarteArticleProps) {
  const supplement = ligne.supplement ?? 0;
  const ligneEntierementRemboursee = dejaRembourse >= ligne.quantite;
  const prixTotal = ligne.prix * ligne.quantite + supplement;
  // Le supplément est remboursé avec le dernier exemplaire de la ligne
  const montantRembourse =
    dejaRembourse * ligne.prix + (ligneEntierementRemboursee ? supplement : 0);
  const montantFinal = prixTotal - montantRembourse;
  const aUnRemboursement = dejaRembourse > 0;

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium">{ligne.libelle}</p>
        {aUnRemboursement && (
          <Badge variant="outline" className="shrink-0 text-xs">
            {dejaRembourse}/{ligne.quantite} remboursé
            {dejaRembourse > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>Quantité</span>
        <span className="text-right text-foreground">{ligne.quantite}</span>
        <span>Prix unitaire</span>
        <span className="text-right text-foreground">
          {ligne.prix.toFixed(2)} €
        </span>
        {supplement > 0 && (
          <>
            <span>Supplément sans carte</span>
            <span className="text-right text-foreground">
              {supplement.toFixed(2)} €
            </span>
          </>
        )}
        <span>Sous-total</span>
        <span className="text-right font-medium text-foreground">
          {prixTotal.toFixed(2)} €
        </span>
      </div>

      {aUnRemboursement && (
        <>
          <Separator />
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>Quantité remboursée</span>
            <span className="text-right text-foreground">{dejaRembourse}</span>
            <span>Montant remboursé</span>
            <span className="text-right text-foreground">
              -{montantRembourse.toFixed(2)} €
            </span>
          </div>
        </>
      )}

      <div className="flex items-center justify-between border-t pt-2 text-sm font-semibold">
        <span>{aUnRemboursement ? "Montant final" : "Total"}</span>
        <span className="text-primary">{montantFinal.toFixed(2)} €</span>
      </div>

      {ligne.type === "cle" && ligne.justificatifs && (
        <div className="flex flex-col gap-1.5 rounded-md border bg-muted/50 p-3">
          {" "}
          {ligne.justificatifs.numeroCle && (
            <p className="text-xs text-muted-foreground">
              N° de clé :{" "}
              <span className="font-medium text-foreground">
                {ligne.justificatifs.numeroCle}
              </span>
            </p>
          )}
          {ligne.justificatifs.fichierCartePath && (
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant="outline"
                size="sm"
                className="h-auto w-full cursor-pointer justify-start whitespace-normal px-4 py-2.5 text-left leading-snug"
                onClick={() =>
                  onVoirDocument(ligne.justificatifs!.fichierCartePath!)
                }
              >
                <FileText className="size-3.5 shrink-0" aria-hidden="true" />{" "}
                Carte de propriété
                <ExternalLink
                  className="size-3 shrink-0"
                  aria-hidden="true"
                />{" "}
              </Button>
            </motion.div>
          )}
          {ligne.justificatifs.fichiersPaths &&
            Object.entries(ligne.justificatifs.fichiersPaths).map(
              ([docId, chemin]) => (
                <motion.div
                  key={docId}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-auto w-full cursor-pointer justify-start whitespace-normal px-4 py-2.5 text-left leading-snug"
                    onClick={() => onVoirDocument(chemin)}
                  >
                    <FileText className="size-3.5 shrink-0" />
                    {LABEL_PAR_DOC_ID[docId] ?? docId}
                    <ExternalLink className="size-3 shrink-0" />
                  </Button>
                </motion.div>
              ),
            )}
        </div>
      )}
    </div>
  );
}

export function CommandeDetailSheet({
  commande,
  open,
  onOpenChange,
}: CommandeDetailSheetProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [elargi, setElargi] = useState(false);

  const [remboursements, setRemboursements] = useState<Remboursement[]>([]);
  const [dialogRemboursementOuvert, setDialogRemboursementOuvert] =
    useState(false);
  const [dialogHistoriqueOuvert, setDialogHistoriqueOuvert] = useState(false);
  const [selection, setSelection] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!open || !commande) return;

    const supabase = createClient();
    supabase
      .from("remboursements")
      .select("id, montant, lignes_remboursees, created_at")
      .eq("commande_id", commande.id)
      .order("created_at", { ascending: false })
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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- réinitialise la sélection et l'état d'agrandissement à chaque ouverture du Sheet, nécessaire pour repartir sur un état propre
    setSelection({});
    // eslint-disable-next-line react-hooks/set-state-in-effect -- idem, l'agrandissement ne doit pas persister d'une commande à l'autre
    setElargi(false);
  }, [open, commande]);

  if (!commande) return null;

  const config = statutConfig[commande.statut];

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
  const totalFinal = commande.total - montantDejaRembourse;

  const lignesRemboursables = commande.lignes.filter((l) => {
    const dejaRembourse = quantiteDejaRembourseeParLigne[l.id] ?? 0;
    return dejaRembourse < l.quantite;
  });

  // Même règle que le serveur (rembourserCommande) : le supplément éventuel
  // est remboursé avec le dernier exemplaire de la ligne.
  const montantSelection = commande.lignes.reduce((somme, l) => {
    const quantiteSelectionnee = selection[l.id] ?? 0;
    if (quantiteSelectionnee <= 0) return somme;

    const dejaRembourse = quantiteDejaRembourseeParLigne[l.id] ?? 0;
    const supplement =
      dejaRembourse + quantiteSelectionnee >= l.quantite
        ? (l.supplement ?? 0)
        : 0;

    return somme + l.prix * quantiteSelectionnee + supplement;
  }, 0);

  const auMoinsUneSelection = Object.values(selection).some((q) => q > 0);

  const peutRembourser =
    (commande.statut === "payee" || commande.statut === "prete") &&
    lignesRemboursables.length > 0;
  const peutMarquerPrete = commande.statut === "payee";

  function libelleLigne(ligneId: string): string {
    return commande?.lignes.find((l) => l.id === ligneId)?.libelle ?? "Article";
  }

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

  const boutonHistorique =
    remboursements.length > 0 ? (
      <Tooltip>
        <TooltipTrigger
          render={
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setDialogHistoriqueOuvert(true)}
              aria-label="Historique des remboursements"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground"
            />
          }
        >
          <History className="size-4" aria-hidden="true" />{" "}
        </TooltipTrigger>
        <TooltipContent>
          Voir l&apos;historique des remboursements
        </TooltipContent>
      </Tooltip>
    ) : null;

  const boutonsAction = (
    <>
      {peutMarquerPrete && (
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
            <CheckCircle2 className="size-4" aria-hidden="true" /> Marquer comme
            prête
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
                pour l&apos;informer que sa commande est prête à être récupérée.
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

      <div className="flex gap-2">
        {peutRembourser && (
          <motion.div
            className="flex-1"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              variant="outline"
              className="w-full cursor-pointer"
              onClick={() => setDialogRemboursementOuvert(true)}
            >
              <RotateCcw className="size-4" aria-hidden="true" /> Rembourser
            </Button>
          </motion.div>
        )}

        {boutonHistorique}
      </div>
    </>
  );

  const identiteEtStatut = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-muted-foreground">Statut</h3>
        <Badge variant={config.variant} className="w-fit">
          {config.label}
        </Badge>
      </div>

      <Separator />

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

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-muted-foreground">Adresse</h3>
        <p className="text-sm">{commande.rue}</p>
        <p className="text-sm">
          {commande.codePostal} {commande.ville}
        </p>
      </div>
    </div>
  );

  const totalEtActions = (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-semibold">Total</span>
        <span className="text-xl font-bold text-primary">
          {totalFinal.toFixed(2)} €
        </span>
      </div>
      {(peutMarquerPrete || peutRembourser || remboursements.length > 0) && (
        <div className="flex flex-col gap-2">{boutonsAction}</div>
      )}
    </div>
  );

  const listeArticles = (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-muted-foreground">
        Articles commandés
      </h3>
      <div className="flex flex-col gap-3">
        {commande.lignes.map((ligne) => (
          <CarteArticle
            key={ligne.id}
            ligne={ligne}
            dejaRembourse={quantiteDejaRembourseeParLigne[ligne.id] ?? 0}
            onVoirDocument={handleVoirDocument}
          />
        ))}
      </div>
    </div>
  );

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className={`flex w-full flex-col sm:!max-w-2xl ${elargi ? "md:!max-w-6xl" : ""}`}
          showCloseButton={false}
        >
          <SheetHeader className="flex-row items-center justify-between bg-primary py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
                <Package
                  className="size-5 text-primary-foreground"
                  aria-hidden="true"
                />{" "}
              </div>
              <div className="flex min-w-0 flex-col">
                <SheetTitle className="truncate text-primary-foreground">
                  {commande.prenom} {commande.nom}
                </SheetTitle>
                <p className="truncate text-sm text-primary-foreground/80">
                  Commande du{" "}
                  {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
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
                <X className="size-4" />
              </motion.button>
            </div>
          </SheetHeader>

          {!elargi ? (
            // Mode normal — mise en page verticale classique
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
              {identiteEtStatut}
              <Separator />
              {listeArticles}
              <Separator />
              {totalEtActions}
            </div>
          ) : (
            // Mode élargi — articles à gauche (contenu long), identité/total à droite
            <div className="flex flex-1 overflow-hidden">
              <div className="flex w-full flex-col overflow-y-auto px-4 py-4 md:w-1/2">
                {listeArticles}
              </div>

              <Separator orientation="vertical" className="hidden md:block" />

              <div className="hidden w-1/2 flex-col overflow-y-auto px-4 py-4 md:flex">
                {identiteEtStatut}
                <div className="flex-1" />
                <Separator className="my-4" />
                {totalEtActions}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Dialog historique des remboursements */}
      <Dialog
        open={dialogHistoriqueOuvert}
        onOpenChange={setDialogHistoriqueOuvert}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Historique des remboursements</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            {remboursements.map((r) => (
              <div
                key={r.id}
                className="flex flex-col gap-1 rounded-md border bg-muted/50 p-3 text-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {new Date(r.createdAt).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span className="font-semibold text-primary">
                    -{r.montant.toFixed(2)} €
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {r.lignesRemboursees
                    .map((lr) => `${libelleLigne(lr.ligneId)} ×${lr.quantite}`)
                    .join(", ")}
                </p>
              </div>
            ))}
          </div>

          <Separator />

          <div className="flex items-center justify-between font-semibold">
            <span>Total remboursé</span>
            <span className="text-primary">
              {montantDejaRembourse.toFixed(2)} €
            </span>
          </div>
        </DialogContent>
      </Dialog>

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
                    {(ligne.supplement ?? 0) > 0 && (
                      <span className="text-xs text-muted-foreground">
                        Supplément sans carte (
                        {(ligne.supplement ?? 0).toFixed(2)} €) remboursé avec
                        le dernier exemplaire.
                      </span>
                    )}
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
                        <Minus className="size-3" aria-hidden="true" />{" "}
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
                        <Plus className="size-3" aria-hidden="true" />{" "}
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
                <X className="size-4" aria-hidden="true" /> Annuler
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
                  <Check className="size-4" aria-hidden="true" />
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
