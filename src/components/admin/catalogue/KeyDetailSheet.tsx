"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  KeyRound,
  Trash2,
  Pencil,
  Save,
  X,
  Maximize2,
  Minimize2,
  RotateCw,
  FileText,
} from "lucide-react";
import type { CleBrevetee, PrerequisType } from "@/lib/types/catalogue";
import type { Attestation } from "@/lib/types/attestation";
import { Spinner } from "@/components/ui/spinner";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { ImageCropperDialog } from "@/components/admin/ImageCropperDialog";
import { listerAttestations } from "@/lib/attestations/actions";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
import { uploaderPhotoCleBrevetee } from "@/lib/catalogue/actions";
import { toast } from "sonner";

const TOUS_PREREQUIS: PrerequisType[] = [
  "FOURNIR LE N° DE CLE",
  "FOURNIR CARTE OU JUSTIFICATIFS",
  "N° DE CARTE OU JUSTIFICATIFS",
  "SI PERTE CARTE = RENOUVELLEMENT PAYANT",
  "CLE MODELE A FOURNIR OBLIGATOIREMENT",
];

type Erreurs = Partial<
  Record<"reference" | "marquePrincipale" | "modele" | "prix", string>
>;

type KeyDetailSheetProps = {
  cle: CleBrevetee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (cle: CleBrevetee, estNouvelle: boolean) => Promise<void>;
  onDelete: (reference: string) => Promise<void>;
  onVerifierUtilisation: (reference: string) => Promise<number>;
};

export function KeyDetailSheet({
  cle,
  open,
  onOpenChange,
  onSave,
  onDelete,
  onVerifierUtilisation,
}: KeyDetailSheetProps) {
  const [modeEdition, setModeEdition] = useState(cle?.reference === "");
  const [brouillon, setBrouillon] = useState<CleBrevetee | null>(cle);
  const [estNouvelle] = useState(() => cle?.reference === "");
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  const [nbCommandes, setNbCommandes] = useState(0);
  const [verificationEchouee, setVerificationEchouee] = useState(false);
  const [elargi, setElargi] = useState(false);

  const [fichierOriginal, setFichierOriginal] = useState<File | undefined>();
  const [urlOriginale, setUrlOriginale] = useState<string | null>(null);
  const [imageRecadree, setImageRecadree] = useState<Blob | null>(null);
  const [apercuImage, setApercuImage] = useState<string | null>(null);
  const [dialogCropOuvert, setDialogCropOuvert] = useState(false);

  const [attestationsDisponibles, setAttestationsDisponibles] = useState<
    Attestation[]
  >([]);

  useEffect(() => {
    if (!cle || estNouvelle) return;

    onVerifierUtilisation(cle.reference)
      .then((nb) => {
        setNbCommandes(nb);
        setVerificationEchouee(false);
      })
      .catch(() => {
        setNbCommandes(0);
        setVerificationEchouee(true);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'agrandissement et l'image ne doivent pas persister d'une clé à l'autre
    setElargi(false);
    setFichierOriginal(undefined);
    setImageRecadree(null);
  }, [open, cle]);

  useEffect(() => {
    if (!open) return;
    listerAttestations().then((resultat) => {
      if (resultat.success) {
        setAttestationsDisponibles(resultat.attestations);
      }
    });
  }, [open]);

  useEffect(() => {
    if (!fichierOriginal) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUrlOriginale(null);
      return;
    }
    const url = URL.createObjectURL(fichierOriginal);
    setUrlOriginale(url);
    return () => URL.revokeObjectURL(url);
  }, [fichierOriginal]);

  useEffect(() => {
    if (!imageRecadree) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setApercuImage(null);
      return;
    }
    const url = URL.createObjectURL(imageRecadree);
    setApercuImage(url);
    return () => URL.revokeObjectURL(url);
  }, [imageRecadree]);

  if (!cle || !brouillon) return null;

  function togglePrerequis(p: PrerequisType) {
    setBrouillon((prev) => {
      if (!prev) return prev;
      const existe = prev.prerequis.includes(p);
      return {
        ...prev,
        prerequis: existe
          ? prev.prerequis.filter((x) => x !== p)
          : [...prev.prerequis, p],
      };
    });
  }

  function toggleAttestation(id: string) {
    setBrouillon((prev) => {
      if (!prev) return prev;
      const liste = prev.attestations ?? [];
      const existe = liste.includes(id);
      return {
        ...prev,
        attestations: existe ? liste.filter((x) => x !== id) : [...liste, id],
      };
    });
  }

  function valider(): boolean {
    if (!brouillon) return false;
    const nouvellesErreurs: Erreurs = {};

    if (estNouvelle && brouillon.reference.trim() === "") {
      nouvellesErreurs.reference = "La référence est obligatoire.";
    }
    if (brouillon.marquePrincipale.trim() === "") {
      nouvellesErreurs.marquePrincipale =
        "La marque principale est obligatoire.";
    }
    if (brouillon.modele.trim() === "") {
      nouvellesErreurs.modele = "Le modèle est obligatoire.";
    }
    if (!brouillon.prix || brouillon.prix <= 0) {
      nouvellesErreurs.prix = "Le prix doit être supérieur à 0.";
    }

    setErreurs(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  }

  async function handleSave() {
    if (!brouillon) return;
    if (!valider()) return;

    setEnregistrementEnCours(true);
    try {
      let cleAEnregistrer = brouillon;

      if (imageRecadree) {
        const ancienNomFichier =
          brouillon.image &&
          !brouillon.image.includes("/") &&
          !brouillon.image.includes("http")
            ? brouillon.image
            : undefined;

        let resultatUpload;
        try {
          resultatUpload = await uploaderPhotoCleBrevetee(
            imageRecadree,
            brouillon.reference,
            ancienNomFichier,
          );
        } catch (err) {
          // Réseau coupé, requête refusée, erreur serveur : sans ce catch,
          // l'admin ne voyait rien.
          console.error("Erreur envoi photo clé:", err);
          toast.error(
            "L'envoi de la photo a échoué. Vérifiez votre connexion, puis réessayez.",
          );
          return;
        }

        if (!resultatUpload.success) {
          toast.error(resultatUpload.message);
          return;
        }

        cleAEnregistrer = { ...brouillon, image: resultatUpload.chemin };
      }

      await onSave(cleAEnregistrer, estNouvelle);
      onOpenChange(false);
    } finally {
      setEnregistrementEnCours(false);
    }
  }

  async function handleConfirmerSuppression() {
    setSuppressionEnCours(true);
    try {
      await onDelete(cle!.reference);
      onOpenChange(false);
    } finally {
      setSuppressionEnCours(false);
    }
  }

  const urlImageExistante = getUrlPhotoCleBrevetee(brouillon.image);

  const imageBloc = (
    <>
      {!modeEdition && (
        <div className="relative aspect-square w-full min-h-56 overflow-hidden rounded-md border bg-white">
          {urlImageExistante ? (
            <Image
              src={urlImageExistante}
              alt={brouillon.modele}
              fill
              className="object-contain p-4"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <KeyRound
                className="size-12 text-muted-foreground/40"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      )}
      {modeEdition && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="image">Photo</Label>

          {apercuImage || urlImageExistante ? (
            <div className="flex flex-col gap-2 rounded-lg border p-3">
              <div className="relative aspect-square w-full max-w-40 self-center overflow-hidden rounded-md border bg-white">
                {apercuImage ? (
                  // eslint-disable-next-line @next/next/no-img-element -- aperçu local via URL.createObjectURL, non compatible avec l'optimisation next/image
                  <img
                    src={apercuImage}
                    alt="Aperçu de la nouvelle photo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={urlImageExistante!}
                    alt="Photo actuelle"
                    fill
                    className="object-contain p-1"
                  />
                )}
              </div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full cursor-pointer"
                  onClick={() => {
                    if (!apercuImage && urlImageExistante) {
                      // Recadrer l'image déjà existante : on la charge comme "originale"
                      setUrlOriginale(urlImageExistante);
                    }
                    setDialogCropOuvert(true);
                  }}
                >
                  <RotateCw className="size-3.5" aria-hidden="true" />
                  Recadrer
                </Button>
              </motion.div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">JPEG ou PNG</p>
          )}

          <Input
            id="image"
            type="file"
            accept=".jpg,.jpeg,.png"
            className="cursor-pointer"
            onChange={(e) => {
              const fichier = e.target.files?.[0];
              if (!fichier) return;
              setFichierOriginal(fichier);
              setDialogCropOuvert(true);
            }}
          />
        </div>
      )}
    </>
  );

  const infosBloc = (
    <div className="flex flex-col gap-4">
      {/* Identité */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="reference">Référence *</Label>
        {estNouvelle ? (
          <>
            <Input
              id="reference"
              value={brouillon.reference}
              onChange={(e) =>
                setBrouillon({ ...brouillon, reference: e.target.value })
              }
              aria-invalid={!!erreurs.reference}
            />
            {erreurs.reference && (
              <p className="text-xs text-destructive">{erreurs.reference}</p>
            )}
          </>
        ) : (
          <p className="text-sm font-medium">{brouillon.reference}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="marquePrincipale">Marque principale *</Label>
          {modeEdition ? (
            <>
              <Input
                id="marquePrincipale"
                value={brouillon.marquePrincipale}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    marquePrincipale: e.target.value,
                  })
                }
                aria-invalid={!!erreurs.marquePrincipale}
              />
              {erreurs.marquePrincipale && (
                <p className="text-xs text-destructive">
                  {erreurs.marquePrincipale}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm">{brouillon.marquePrincipale}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="marqueAlternative">Marque alternative</Label>
          {modeEdition ? (
            <Input
              id="marqueAlternative"
              value={brouillon.marqueAlternative ?? ""}
              onChange={(e) =>
                setBrouillon({
                  ...brouillon,
                  marqueAlternative: e.target.value || undefined,
                })
              }
            />
          ) : (
            <p className="text-sm">{brouillon.marqueAlternative || "—"}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="modele">Modèle *</Label>
        {modeEdition ? (
          <>
            <Input
              id="modele"
              value={brouillon.modele}
              onChange={(e) =>
                setBrouillon({ ...brouillon, modele: e.target.value })
              }
              aria-invalid={!!erreurs.modele}
            />
            {erreurs.modele && (
              <p className="text-xs text-destructive">{erreurs.modele}</p>
            )}
          </>
        ) : (
          <p className="text-sm">{brouillon.modele}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="designation">Désignation</Label>
        {modeEdition ? (
          <Textarea
            id="designation"
            value={brouillon.designation ?? ""}
            onChange={(e) =>
              setBrouillon({
                ...brouillon,
                designation: e.target.value || undefined,
              })
            }
            rows={4}
          />
        ) : (
          <p className="whitespace-pre-line text-sm">
            {brouillon.designation || "—"}
          </p>
        )}
      </div>

      <Separator />

      {/* Tarification */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prix">Prix (€) *</Label>
          {modeEdition ? (
            <>
              <Input
                id="prix"
                type="number"
                step="0.01"
                value={brouillon.prix}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    prix: Number(e.target.value),
                  })
                }
                aria-invalid={!!erreurs.prix}
              />
              {erreurs.prix && (
                <p className="text-xs text-destructive">{erreurs.prix}</p>
              )}
            </>
          ) : (
            <p className="text-2xl font-bold text-primary">
              {brouillon.prix} €
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prixPro">Prix professionnel (€)</Label>
          {modeEdition ? (
            <>
              <Input
                id="prixPro"
                type="number"
                step="0.01"
                placeholder="Laisser vide si non défini"
                value={brouillon.prixPro ?? ""}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    prixPro:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
              <p className="text-xs text-muted-foreground">
                Tarif appliqué aux clients professionnels connectés. Laissez
                vide pour appliquer le prix normal.
              </p>
            </>
          ) : brouillon.prixPro !== undefined ? (
            <p className="text-lg font-semibold text-primary">
              {brouillon.prixPro} €
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Non défini (prix normal appliqué)
            </p>
          )}
        </div>
      </div>

      <Separator />

      {/* Détails */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="type">Type *</Label>
          {modeEdition ? (
            <Select
              value={brouillon.type}
              onValueChange={(val) =>
                setBrouillon({
                  ...brouillon,
                  type: (val ?? "INDIVIDUELLE") as "INDIVIDUELLE" | "PASSE",
                })
              }
            >
              <SelectTrigger id="type" className="cursor-pointer">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INDIVIDUELLE">INDIVIDUELLE</SelectItem>
                <SelectItem value="PASSE">PASSE</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <Badge variant="outline" className="w-fit">
              {brouillon.type}
            </Badge>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="delai">Délai de livraison</Label>
          {modeEdition ? (
            <Input
              id="delai"
              value={brouillon.delaiLivraison}
              onChange={(e) =>
                setBrouillon({
                  ...brouillon,
                  delaiLivraison: e.target.value,
                })
              }
            />
          ) : (
            <p className="text-sm">{brouillon.delaiLivraison || "—"}</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Prérequis */}
      <div className="flex flex-col gap-1.5">
        <Label>Prérequis</Label>
        {modeEdition ? (
          <div className="flex flex-col gap-2">
            {TOUS_PREREQUIS.map((p) => (
              <label
                key={p}
                className="flex cursor-pointer items-center gap-2 text-xs"
              >
                <input
                  type="checkbox"
                  checked={brouillon.prerequis.includes(p)}
                  onChange={() => togglePrerequis(p)}
                  className="cursor-pointer accent-primary"
                />
                {p}
              </label>
            ))}
          </div>
        ) : brouillon.prerequis.length > 0 ? (
          <ul className="list-inside list-disc text-sm">
            {brouillon.prerequis.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Aucun</p>
        )}
      </div>

      <Separator />

      {/* Attestations */}
      <div className="flex flex-col gap-1.5">
        <Label>Attestations sur l&apos;honneur</Label>
        {modeEdition ? (
          <div className="flex flex-col gap-2 rounded-md border p-3">
            {attestationsDisponibles.length > 0 ? (
              attestationsDisponibles.map((a) => (
                <label
                  key={a.id}
                  className="flex cursor-pointer items-center gap-2 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={(brouillon.attestations ?? []).includes(a.id)}
                    onChange={() => toggleAttestation(a.id)}
                    className="cursor-pointer accent-primary"
                  />
                  {a.nom}
                </label>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">
                Aucune attestation disponible. Ajoutez-en depuis la page
                Attestations.
              </p>
            )}
          </div>
        ) : (brouillon.attestations ?? []).length > 0 ? (
          <div className="flex flex-col gap-1.5">
            {attestationsDisponibles
              .filter((a) => brouillon.attestations.includes(a.id))
              .map((a) => (
                <div key={a.id} className="flex items-center gap-2 text-sm">
                  <FileText
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />{" "}
                  {a.nom}
                </div>
              ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Aucune</p>
        )}
      </div>

      {verificationEchouee && (
        <MessageErreur message="Impossible de vérifier si cette clé a déjà été commandée." />
      )}

      {nbCommandes > 0 && (
        <>
          <Separator />
          <p className="text-xs text-muted-foreground">
            Cette clé a été commandée {nbCommandes} fois.
          </p>
        </>
      )}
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
              setBrouillon(cle);
              setErreurs({});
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
          onClick={handleSave}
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
          <Pencil className="size-4" aria-hidden="true" />
          Modifier
        </Button>
      </motion.div>

      <AlertDialog>
        <AlertDialogTrigger
          render={
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              aria-label="Supprimer"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground"
            />
          }
        >
          <Trash2 className="size-4 text-destructive" aria-hidden="true" />{" "}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette clé ?</AlertDialogTitle>
            <AlertDialogDescription>
              {nbCommandes > 0 ? (
                <>
                  Cette clé a été commandée <strong>{nbCommandes} fois</strong>.
                  La supprimer ne modifiera pas les commandes déjà passées
                  (elles conservent leurs propres données), mais elle ne sera
                  plus disponible pour de nouvelles commandes. Continuer ?
                </>
              ) : (
                <>
                  Cette action est irréversible. La clé{" "}
                  <strong>
                    {brouillon.marquePrincipale} {brouillon.modele}
                  </strong>{" "}
                  (réf. {brouillon.reference}) sera définitivement supprimée du
                  catalogue.
                </>
              )}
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
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className={`flex w-full flex-col sm:!max-w-xl ${elargi ? "md:!max-w-5xl" : ""}`}
          showCloseButton={false}
        >
          <SheetHeader className="flex-row items-center justify-between bg-primary py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
                <KeyRound
                  className="size-5 text-primary-foreground"
                  aria-hidden="true"
                />{" "}
              </div>
              <div className="flex min-w-0 flex-col">
                <SheetTitle className="truncate text-primary-foreground">
                  {estNouvelle ? "Nouvelle clé brevetée" : brouillon.reference}
                </SheetTitle>
                <p className="truncate text-sm text-primary-foreground/80">
                  {estNouvelle
                    ? "Ajout au catalogue"
                    : modeEdition
                      ? "Modification en cours"
                      : "Détail de la clé"}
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
                <X className="size-4" aria-hidden="true" />{" "}
              </motion.button>
            </div>
          </SheetHeader>

          {!elargi ? (
            // Mode normal — mise en page verticale classique, inchangée
            <>
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
                {imageBloc}
                {infosBloc}
              </div>
              <div className="border-t p-4">{boutonsAction}</div>
            </>
          ) : (
            // Mode élargi — 2 colonnes : image à gauche (fixe), infos scrollables à droite
            <div className="flex flex-1 overflow-hidden">
              <div className="hidden w-2/5 flex-col px-4 py-4 md:flex">
                {imageBloc}
              </div>

              <Separator orientation="vertical" className="hidden md:block" />

              <div className="flex w-full flex-col overflow-y-auto md:w-3/5">
                <div className="flex-1 px-4 py-4">{infosBloc}</div>
                <div className="border-t p-4">{boutonsAction}</div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <ImageCropperDialog
        open={dialogCropOuvert}
        onOpenChange={setDialogCropOuvert}
        imageSrc={urlOriginale}
        onValider={(blob) => setImageRecadree(blob)}
      />
    </>
  );
}
