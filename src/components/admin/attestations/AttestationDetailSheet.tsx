"use client";

import { useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { motion } from "motion/react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { MessageErreur } from "@/components/commun/MessageErreur";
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
import { FileText, Save, X, Trash2, ExternalLink, Pencil } from "lucide-react";
import {
  uploaderAttestation,
  creerAttestation,
  modifierAttestation,
  supprimerAttestation,
} from "@/lib/attestations/actions";
import { getUrlPubliqueAttestation } from "@/lib/attestations/images";
import type { Attestation } from "@/lib/types/attestation";

import { TAILLE_MAX_MO } from "@/lib/fichiers/limites";
import { preparerFichier } from "@/lib/fichiers/preparerFichier";

type AttestationDetailSheetProps = {
  attestation: Attestation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

export function AttestationDetailSheet({
  attestation,
  open,
  onOpenChange,
  onSaved,
}: AttestationDetailSheetProps) {
  const estNouvelle = attestation?.id === "";
  const [modeEdition, setModeEdition] = useState(estNouvelle);
  const [nom, setNom] = useState(attestation?.nom ?? "");
  const [nouveauFichier, setNouveauFichier] = useState<File | undefined>();
  const [erreur, setErreur] = useState<string | null>(null);
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  if (!attestation) return null;

  function handleFichier(fichier: File | undefined) {
    setNouveauFichier(fichier);
    if (fichier && !nom.trim()) {
      // Par défaut, le nom reprend celui du fichier (sans extension)
      setNom(fichier.name.replace(/\.pdf$/i, ""));
    }
  }

  // Contrôle le fichier dès la sélection : type et taille, avec un message immédiat.
  async function handleChoixFichier(e: ChangeEvent<HTMLInputElement>) {
    const champ = e.target;
    const brut = champ.files?.[0];
    setErreur(null);

    if (!brut) {
      handleFichier(undefined);
      return;
    }

    if (brut.type !== "application/pdf") {
      setErreur("Seuls les fichiers PDF sont acceptés.");
      champ.value = "";
      handleFichier(undefined);
      return;
    }

    const resultat = await preparerFichier(brut);
    if (!resultat.ok) {
      setErreur(resultat.message);
      champ.value = "";
      handleFichier(undefined);
      return;
    }
    handleFichier(resultat.fichier);
  }

  async function handleEnregistrer() {
    setErreur(null);

    if (!nom.trim()) {
      setErreur("Le nom est obligatoire.");
      return;
    }
    if (estNouvelle && !nouveauFichier) {
      setErreur("Merci de sélectionner un fichier PDF.");
      return;
    }

    setEnregistrementEnCours(true);
    try {
      if (estNouvelle) {
        const resultatUpload = await uploaderAttestation(nouveauFichier!);
        if (!resultatUpload.success) {
          setErreur(resultatUpload.message ?? "Erreur lors de l'envoi.");
          return;
        }
        const resultat = await creerAttestation(nom, resultatUpload.chemin!);
        if (!resultat.success) {
          setErreur(resultat.message ?? "Une erreur est survenue.");
          return;
        }
        toast.success("Attestation créée avec succès.");
      } else {
        let nouveauChemin: string | undefined;
        if (nouveauFichier) {
          const resultatUpload = await uploaderAttestation(nouveauFichier);
          if (!resultatUpload.success) {
            setErreur(resultatUpload.message ?? "Erreur lors de l'envoi.");
            return;
          }
          nouveauChemin = resultatUpload.chemin;
        }
        const resultat = await modifierAttestation(
          attestation!.id,
          nom,
          nouveauChemin,
          nouveauChemin ? attestation!.cheminFichier : undefined,
        );
        if (!resultat.success) {
          setErreur(resultat.message ?? "Une erreur est survenue.");
          return;
        }
        toast.success("Attestation modifiée avec succès.");
      }

      onOpenChange(false);
      onSaved();
    } catch (err) {
      // Réseau coupé, requête refusée par la plateforme (413), erreur serveur :
      // sans ce catch, l'admin ne voyait rien.
      console.error("Erreur enregistrement attestation:", err);
      setErreur(
        "L'enregistrement a échoué. Vérifiez votre connexion, puis réessayez.",
      );
    } finally {
      setEnregistrementEnCours(false);
    }
  }

  async function handleConfirmerSuppression() {
    setSuppressionEnCours(true);
    try {
      const resultat = await supprimerAttestation(
        attestation!.id,
        attestation!.cheminFichier,
      );
      if (resultat.success) {
        toast.success("Attestation supprimée avec succès.");
        onOpenChange(false);
        onSaved();
      } else {
        toast.error(resultat.message ?? "Une erreur est survenue.");
      }
    } finally {
      setSuppressionEnCours(false);
    }
  }

  const infosBloc = (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nom">Nom {modeEdition && "*"}</Label>
        {modeEdition ? (
          <Input
            id="nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
          />
        ) : (
          <p className="text-sm font-medium">{attestation.nom}</p>
        )}
      </div>
      {!modeEdition && <Separator />}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="fichier">Fichier PDF {estNouvelle && "*"}</Label>

        {!estNouvelle && (
          <motion.a
            href={getUrlPubliqueAttestation(attestation.cheminFichier)}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-3 rounded-lg border p-3 text-sm hover:bg-accent"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <FileText
                className="size-4 text-primary"
                aria-hidden="true"
              />{" "}
            </div>
            <div className="flex-1">
              <p className="font-medium">
                {nouveauFichier
                  ? "Fichier actuel (sera remplacé)"
                  : "Voir le fichier actuel"}
              </p>
            </div>
            <ExternalLink
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />{" "}
          </motion.a>
        )}

        {modeEdition && (
          <>
            <Input
              id="fichier"
              type="file"
              accept=".pdf"
              className="cursor-pointer"
              onChange={handleChoixFichier}
            />
            <p className="text-xs text-muted-foreground">
              PDF uniquement - {TAILLE_MAX_MO} Mo maximum
            </p>
            {nouveauFichier && (
              <p className="text-xs text-muted-foreground">
                Fichier sélectionné : {nouveauFichier.name}
              </p>
            )}
          </>
        )}
      </div>
      {erreur && <MessageErreur message={erreur} />}{" "}
    </div>
  );

  const boutonsAction = modeEdition ? (
    <div className="flex gap-2">
      <motion.div
        className="flex-1"
        whileHover={!enregistrementEnCours ? { scale: 1.02 } : undefined}
        whileTap={!enregistrementEnCours ? { scale: 0.98 } : undefined}
      >
        <Button
          variant="outline"
          className="w-full cursor-pointer"
          disabled={enregistrementEnCours}
          onClick={() => {
            if (estNouvelle) {
              onOpenChange(false);
            } else {
              setNom(attestation.nom);
              setNouveauFichier(undefined);
              setErreur(null);
              setModeEdition(false);
            }
          }}
        >
          <X className="size-4" />
          Annuler
        </Button>
      </motion.div>
      <motion.div
        className="flex-1"
        whileHover={!enregistrementEnCours ? { scale: 1.02 } : undefined}
        whileTap={!enregistrementEnCours ? { scale: 0.98 } : undefined}
      >
        <Button
          className="w-full cursor-pointer"
          onClick={handleEnregistrer}
          disabled={enregistrementEnCours}
        >
          {enregistrementEnCours ? (
            <Spinner className="size-4" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          Enregistrer
        </Button>
      </motion.div>
    </div>
  ) : (
    <div className="flex gap-2">
      <motion.div
        className="flex-1"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button
          className="w-full cursor-pointer"
          onClick={() => setModeEdition(true)}
        >
          <Pencil className="size-4" aria-hidden="true" /> Modifier
        </Button>
      </motion.div>

      <AlertDialog>
        <AlertDialogTrigger
          render={
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground"
            />
          }
        >
          <Trash2 className="size-4 text-destructive" aria-hidden="true" />{" "}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette attestation ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L&apos;attestation{" "}
              <strong>{attestation.nom}</strong> sera définitivement supprimée.
              Vérifiez qu&apos;aucune clé n&apos;y fait encore référence avant
              de continuer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <AlertDialogCancel className="cursor-pointer">
                <X className="size-4" />
                Annuler
              </AlertDialogCancel>
            </motion.div>
            <motion.div
              whileHover={!suppressionEnCours ? { scale: 1.03 } : undefined}
              whileTap={!suppressionEnCours ? { scale: 0.97 } : undefined}
            >
              <AlertDialogAction
                className="cursor-pointer bg-destructive hover:bg-destructive/90"
                disabled={suppressionEnCours}
                onClick={(e) => {
                  e.preventDefault();
                  handleConfirmerSuppression();
                }}
              >
                {suppressionEnCours ? (
                  <Spinner className="size-4" />
                ) : (
                  <Trash2 className="size-4" aria-hidden="true" />
                )}
                Supprimer
              </AlertDialogAction>
            </motion.div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col sm:max-w-lg"
        showCloseButton={false}
      >
        <SheetHeader className="flex-row items-center justify-between bg-primary py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
              <FileText
                className="size-5 text-primary-foreground"
                aria-hidden="true"
              />{" "}
            </div>
            <SheetTitle className="text-primary-foreground">
              {estNouvelle
                ? "Ajouter une attestation"
                : modeEdition
                  ? "Modifier l'attestation"
                  : "Détail de l'attestation"}
            </SheetTitle>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onOpenChange(false)}
            className="flex shrink-0 cursor-pointer items-center justify-center rounded-md p-2 text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
            aria-label="Fermer"
          >
            <X className="size-4" aria-hidden="true" />{" "}
          </motion.button>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          {infosBloc}
        </div>

        <div className="border-t p-4">{boutonsAction}</div>
      </SheetContent>
    </Sheet>
  );
}
