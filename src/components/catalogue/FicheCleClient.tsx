"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  KeyRound,
  Minus,
  Plus,
  Mail,
  Info,
  Download,
  ClipboardList,
  FileText,
  X,
  ArrowLeft,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DOSSIER_ALTERNATIF } from "@/lib/catalogue/dossierAlternatif";
import { useCart } from "@/lib/catalogue/CartContext";
import type { CleBrevetee } from "@/lib/types/catalogue";
import type { Attestation } from "@/lib/types/attestation";
import { uploaderJustificatif } from "@/lib/catalogue/justificatifs";
import { listerAttestations } from "@/lib/attestations/actions";
import { getUrlPubliqueAttestation } from "@/lib/attestations/images";
import { Spinner } from "@/components/ui/spinner";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
import { getPrixEffectif } from "@/lib/catalogue/prix";
import { useClientConnecte } from "@/hooks/useClientConnecte";
import { ImageAvecWatermark } from "@/components/catalogue/ImageAvecWatermark";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { verifierHumain } from "@/lib/devis/actions";
import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "@/lib/fichiers/limites";
import { preparerFichier } from "@/lib/fichiers/preparerFichier";

const ADRESSE_ENVOI = "Cleacode, 98 Bv. Richard Lenoir, 75011 Paris";

const MSG_ECHEC_ENVOI =
  "L'envoi du document a échoué. Vérifiez votre connexion et la taille du fichier, puis réessayez.";

type FicheCleClientProps = {
  cle: CleBrevetee;
};

export function FicheCleClient({ cle }: FicheCleClientProps) {
  const [quantite, setQuantite] = useState(1);
  const [numeroCle, setNumeroCle] = useState("");
  const [aCarte, setACarte] = useState<boolean | null>(null);
  const [fichierCarte, setFichierCarte] = useState<File | undefined>();
  const [fichiers, setFichiers] = useState<Record<string, File>>({});
  const { ajouterCle } = useCart();
  const router = useRouter();
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [preparationEnCours, setPreparationEnCours] = useState(false);
  const [tooltipTypeOuvert, setTooltipTypeOuvert] = useState(false);
  const [zoomActif, setZoomActif] = useState(false);
  const [positionZoom, setPositionZoom] = useState("50% 50%");

  const [attestationsDisponibles, setAttestationsDisponibles] = useState<
    Attestation[]
  >([]);
  const [dialogAttestationsOuvert, setDialogAttestationsOuvert] =
    useState(false);
  const [selectionAttestations, setSelectionAttestations] = useState<string[]>(
    [],
  );

  const [telechargementEnCours, setTelechargementEnCours] = useState(false);

  // Anti-robot : seulement quand la clé exige des fichiers à envoyer
  const [jeton, setJeton] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);

  const { estPro: estProfessionnel } = useClientConnecte();
  const prixUnitaire = getPrixEffectif(cle, estProfessionnel);

  const urlImage = getUrlPhotoCleBrevetee(cle.image);

  const aNumeroCle = cle.prerequis.includes("FOURNIR LE N° DE CLE");
  const aCarteSection = cle.prerequis.includes(
    "FOURNIR CARTE OU JUSTIFICATIFS",
  );
  const aCleModele = cle.prerequis.includes(
    "CLE MODELE A FOURNIR OBLIGATOIREMENT",
  );
  const aSupplementSiPerte = cle.prerequis.includes(
    "SI PERTE CARTE = RENOUVELLEMENT PAYANT",
  );
  // "N° DE CARTE OU JUSTIFICATIFS" : volontairement ignoré

  const documentsDossier = DOSSIER_ALTERNATIF.filter(
    (doc) => !doc.proUniquement || estProfessionnel,
  );

  const attestationsDeCetteCle = attestationsDisponibles.filter((a) =>
    (cle.attestations ?? []).includes(a.id),
  );

  useEffect(() => {
    if ((cle.attestations ?? []).length === 0) return;
    listerAttestations().then((resultat) => {
      if (resultat.success) {
        setAttestationsDisponibles(resultat.attestations);
      }
    });
  }, [cle.attestations]);

  const numeroCleComplet = !aNumeroCle || numeroCle.trim() !== "";

  const carteComplete =
    !aCarteSection ||
    (aCarte === true
      ? !!fichierCarte
      : aCarte === false
        ? documentsDossier.every((doc) => !!fichiers[doc.id])
        : false);

  const peutAjouter = numeroCleComplet && carteComplete;

  // Une clé avec section "carte" envoie toujours au moins un fichier
  const attenteHumain = aCarteSection && !jeton;

  const supplementApplicable =
    aCarteSection && aCarte === false && aSupplementSiPerte
      ? (cle.supplementSansCarte ?? 0)
      : 0;

  const prixTotal = prixUnitaire * quantite + supplementApplicable;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPositionZoom(`${x}% ${y}%`);
  }

  function ouvrirDialogAttestations() {
    // Toutes sélectionnées par défaut
    setSelectionAttestations(attestationsDeCetteCle.map((a) => a.id));
    setDialogAttestationsOuvert(true);
  }

  function toggleSelectionAttestation(id: string) {
    setSelectionAttestations((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleTelechargerAttestations() {
    setTelechargementEnCours(true);
    try {
      const fichiersSelectionnes = attestationsDeCetteCle.filter((a) =>
        selectionAttestations.includes(a.id),
      );

      // Un seul fichier sélectionné : téléchargement direct, pas besoin de zip
      if (fichiersSelectionnes.length === 1) {
        const url = getUrlPubliqueAttestation(
          fichiersSelectionnes[0].cheminFichier,
        );
        const lien = document.createElement("a");
        lien.href = url;
        lien.download = `${fichiersSelectionnes[0].nom}.pdf`;
        lien.click();
        setDialogAttestationsOuvert(false);
        return;
      }

      // Plusieurs fichiers : regroupés dans un seul zip
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();

      await Promise.all(
        fichiersSelectionnes.map(async (attestation) => {
          const url = getUrlPubliqueAttestation(attestation.cheminFichier);
          const reponse = await fetch(url);
          const blob = await reponse.blob();
          zip.file(`${attestation.nom}.pdf`, blob);
        }),
      );

      const contenuZip = await zip.generateAsync({ type: "blob" });
      const urlZip = URL.createObjectURL(contenuZip);
      const lien = document.createElement("a");
      lien.href = urlZip;
      lien.download = `attestations-${cle.reference}.zip`;
      lien.click();
      URL.revokeObjectURL(urlZip);

      setDialogAttestationsOuvert(false);
    } catch (err) {
      console.error("Erreur téléchargement attestations:", err);
      toast.error("Erreur lors du téléchargement des attestations.");
    } finally {
      setTelechargementEnCours(false);
    }
  }

  // Prépare le fichier dès la sélection : image réduite si besoin, PDF trop
  // gros refusé avec un message immédiat. Le champ est vidé en cas de refus.
  async function choisirFichier(
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<File | undefined> {
    const champ = e.target;
    const brut = champ.files?.[0];
    if (!brut) return undefined;

    setPreparationEnCours(true);
    try {
      const resultat = await preparerFichier(brut);
      if (!resultat.ok) {
        toast.error(resultat.message);
        champ.value = "";
        return undefined;
      }
      return resultat.fichier;
    } finally {
      setPreparationEnCours(false);
    }
  }

  async function handleAjouter() {
    // Un fichier est encore en cours de préparation : on attend, sinon on
    // enverrait l'ancienne version.
    if (preparationEnCours) {
      toast.error(
        "Patientez un instant, le fichier est en cours de préparation.",
      );
      return;
    }

    // Filet de sécurité : on refuse AVANT de consommer le jeton anti-robot
    // et d'appeler le serveur.
    const tousLesFichiers = [
      ...(aCarte === true && fichierCarte ? [fichierCarte] : []),
      ...(aCarte === false ? Object.values(fichiers) : []),
    ];
    const tropGros = tousLesFichiers.find((f) => f.size > TAILLE_MAX_OCTETS);
    if (tropGros) {
      toast.error(
        `« ${tropGros.name} » est trop volumineux (${TAILLE_MAX_MO} Mo maximum).`,
      );
      return;
    }

    setEnvoiEnCours(true);

    try {
      // Clé avec fichiers : prouver d'abord qu'on est humain
      if (aCarteSection) {
        if (!jeton) {
          toast.error(
            "Vérification anti-robot en cours, réessayez dans un instant.",
          );
          return;
        }
        const humain = await verifierHumain(jeton);
        // Un jeton Turnstile ne sert qu'une fois : on en redemande un
        setJeton(null);
        turnstileRef.current?.reset();
        if (!humain.success) {
          toast.error(
            humain.message ?? "Vérification anti-robot échouée. Réessayez.",
          );
          return;
        }
      }

      let fichierCartePath: string | undefined;
      const fichiersPaths: Record<string, string> = {};

      if (aCarte === true && fichierCarte) {
        const resultat = await uploaderJustificatif(fichierCarte);
        if (!resultat.success) {
          toast.error(
            resultat.message ?? "Erreur lors de l'envoi d'un document.",
          );
          return;
        }
        fichierCartePath = resultat.chemin;
      }

      if (aCarte === false) {
        for (const [docId, fichier] of Object.entries(fichiers)) {
          const resultat = await uploaderJustificatif(fichier);
          if (!resultat.success) {
            toast.error(
              resultat.message ?? "Erreur lors de l'envoi d'un document.",
            );
            return;
          }
          fichiersPaths[docId] = resultat.chemin!;
        }
      }

      ajouterCle(
        cle,
        prixUnitaire,
        quantite,
        {
          numeroCle: numeroCle.trim() || undefined,
          aCarte,
          fichierCartePath,
          fichiersPaths:
            Object.keys(fichiersPaths).length > 0 ? fichiersPaths : undefined,
        },
        supplementApplicable,
      );

      toast.success(
        `${cle.marquePrincipale} ${cle.modele} a été ajoutée au panier.`,
      );
      router.push("/cles-brevetees/catalogue");
    } catch (err) {
      // Échec réseau, requête refusée par la plateforme (413) ou erreur
      // serveur : sans ce catch, le client ne voyait rien.
      console.error("Erreur ajout au panier:", err);
      toast.error(MSG_ECHEC_ENVOI);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          href="/cles-brevetees/catalogue"
          className="mb-6 hidden items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
        >
          <ArrowLeft className="size-4" />
          Retour au catalogue
        </Link>

        <div className="grid gap-10 md:grid-cols-2">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative aspect-square cursor-zoom-in self-start overflow-hidden rounded-2xl border bg-white lg:sticky lg:top-32"
            onMouseEnter={() => setZoomActif(true)}
            onMouseLeave={() => setZoomActif(false)}
            onMouseMove={handleMouseMove}
          >
            {urlImage ? (
              <ImageAvecWatermark
                src={urlImage}
                alt={`${cle.marquePrincipale} ${cle.modele}`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{
                  transformOrigin: positionZoom,
                }}
                className={`object-contain p-6 transition-transform duration-200 ${
                  zoomActif ? "scale-200" : "scale-100"
                }`}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                {" "}
                <KeyRound className="size-16 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">
                  Nous nous excusons de ne pas pouvoir publier les photos des
                  clés brevetées de cette marque
                </p>
              </div>
            )}
          </motion.div>

          {/* Infos + formulaire */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col gap-6"
          >
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {cle.marquePrincipale} {cle.modele}
              </h1>
              {cle.marqueAlternative && (
                <p className="text-sm text-muted-foreground">
                  {cle.marqueAlternative}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <Badge variant="outline">Réf. {cle.reference}</Badge>
              <Badge variant={cle.type === "PASSE" ? "secondary" : "default"}>
                {cle.type}
              </Badge>
              <Tooltip
                open={tooltipTypeOuvert}
                onOpenChange={setTooltipTypeOuvert}
              >
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => setTooltipTypeOuvert((o) => !o)}
                    />
                  }
                >
                  <Info className="size-4" />
                </TooltipTrigger>
                <TooltipContent>
                  {cle.type === "PASSE"
                    ? "Clé PASSE : elle peut ouvrir plusieurs serrures différentes avec une seule et même clé (pratique pour un immeuble ou des locaux avec plusieurs accès)."
                    : "Clé INDIVIDUELLE : elle ouvre une seule serrure, propre à votre logement ou local."}
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="text-3xl font-bold text-primary">
              {prixUnitaire.toFixed(2)} €
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                / unité
              </span>
            </p>

            {cle.designation && (
              <div className="flex items-start gap-3 rounded-lg border bg-card p-4 text-sm">
                <ClipboardList className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                <div>
                  <p className="mb-1 font-semibold">
                    Indication pour aide à l&apos;identification
                  </p>
                  <p className="whitespace-pre-line text-muted-foreground">
                    {cle.designation}
                  </p>
                </div>
              </div>
            )}

            {aCleModele && (
              <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
                {" "}
                <Mail className="mt-0.5 size-5 shrink-0" />
                <p>
                  Pour cette clé, l&apos;envoi de la <strong>clé modèle</strong>{" "}
                  est <strong>obligatoire</strong> par courrier, à
                  l&apos;adresse suivante : {ADRESSE_ENVOI}
                </p>
              </div>
            )}

            {(aNumeroCle || aCarteSection) && (
              <div className="flex flex-col gap-6 rounded-2xl border bg-card p-6">
                {aNumeroCle && (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="numero-cle">Numéro de la clé *</Label>
                    <Input
                      id="numero-cle"
                      value={numeroCle}
                      onChange={(e) => setNumeroCle(e.target.value)}
                    />
                  </div>
                )}

                {aNumeroCle && aCarteSection && <Separator />}

                {aCarteSection && (
                  <div className="flex flex-col gap-4">
                    <h2 className="text-sm font-semibold">
                      Carte de propriété
                    </h2>
                    <RadioGroup
                      value={aCarte === null ? "" : aCarte ? "oui" : "non"}
                      onValueChange={(val) => setACarte(val === "oui")}
                    >
                      <label className="flex cursor-pointer items-center gap-2 text-sm">
                        <RadioGroupItem value="oui" />
                        J&apos;ai ma carte de propriété
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-sm">
                        <RadioGroupItem value="non" />
                        Je n&apos;ai pas ma carte de propriété
                        {aSupplementSiPerte && cle.supplementSansCarte && (
                          <span className="text-xs text-muted-foreground">
                            (+{cle.supplementSansCarte.toFixed(2)} €)
                          </span>
                        )}
                      </label>
                    </RadioGroup>

                    {aCarte === true && (
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="fichier-carte">
                          Carte de propriété
                        </Label>
                        <Input
                          id="fichier-carte"
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          className="cursor-pointer"
                          onChange={async (e) =>
                            setFichierCarte(await choisirFichier(e))
                          }
                        />
                        <p className="text-xs text-muted-foreground">
                          JPEG, PNG ou PDF - 10 Mo maximum
                        </p>
                        {fichierCarte && (
                          <p className="text-xs text-muted-foreground">
                            Fichier sélectionné : {fichierCarte.name}
                          </p>
                        )}
                      </div>
                    )}

                    {aCarte === false && (
                      <div className="flex flex-col gap-6">
                        {attestationsDeCetteCle.length > 0 && (
                          <motion.button
                            type="button"
                            onClick={ouvrirDialogAttestations}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            className="group flex cursor-pointer items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-left text-sm transition-colors hover:bg-primary/10"
                          >
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/15">
                              <Download className="size-4 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">
                                Télécharger l&apos;attestation sur
                                l&apos;honneur
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Modèle spécifique à cette clé, à compléter et
                                joindre ci-dessous
                              </p>
                            </div>
                          </motion.button>
                        )}

                        {documentsDossier.map((doc) => (
                          <div key={doc.id} className="flex flex-col gap-1.5">
                            <Label htmlFor={doc.id}>{doc.label}</Label>
                            <Input
                              id={doc.id}
                              type="file"
                              accept=".jpg,.jpeg,.png,.pdf"
                              className="cursor-pointer"
                              onChange={async (e) => {
                                const fichier = await choisirFichier(e);
                                setFichiers((prev) => {
                                  const suite = { ...prev };
                                  if (fichier) suite[doc.id] = fichier;
                                  else delete suite[doc.id];
                                  return suite;
                                });
                              }}
                            />
                            <p className="text-xs text-muted-foreground">
                              JPEG, PNG ou PDF (PDF : {TAILLE_MAX_MO} Mo
                              maximum)
                            </p>
                            {fichiers[doc.id] && (
                              <p className="text-xs text-muted-foreground">
                                Fichier sélectionné : {fichiers[doc.id].name}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {aCarteSection && aCarte !== null && (
              <Turnstile
                ref={turnstileRef}
                siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                options={{ theme: "light" }}
                onSuccess={setJeton}
                onExpire={() => setJeton(null)}
                onError={() => setJeton(null)}
              />
            )}

            <div className="flex flex-col gap-1.5 rounded-lg border bg-card p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  {cle.marquePrincipale} {cle.modele} × {quantite}
                </span>
                <span>{(prixUnitaire * quantite).toFixed(2)} €</span>
              </div>
              {supplementApplicable > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Supplément absence de carte
                  </span>
                  <span>{supplementApplicable.toFixed(2)} €</span>
                </div>
              )}
              <Separator className="my-1" />
              <div className="flex items-center justify-between font-semibold">
                <span>Total</span>
                <span className="text-primary">{prixTotal.toFixed(2)} €</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="outline"
                    size="icon"
                    className="cursor-pointer"
                    onClick={() => setQuantite((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="size-4" />
                  </Button>
                </motion.div>
                <span className="w-8 text-center">{quantite}</span>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="outline"
                    size="icon"
                    className="cursor-pointer"
                    onClick={() => setQuantite((q) => q + 1)}
                  >
                    <Plus className="size-4" />
                  </Button>
                </motion.div>
              </div>
              <motion.div
                className="hidden flex-1 md:block"
                whileHover={
                  peutAjouter && !envoiEnCours ? { scale: 1.02 } : undefined
                }
                whileTap={
                  peutAjouter && !envoiEnCours ? { scale: 0.98 } : undefined
                }
              >
                <Button
                  className="w-full cursor-pointer"
                  size="lg"
                  disabled={!peutAjouter || attenteHumain || envoiEnCours}
                  onClick={handleAjouter}
                >
                  {envoiEnCours && <Spinner className="size-4" />}
                  Ajouter au panier : {prixTotal.toFixed(2)} €
                </Button>
              </motion.div>
            </div>
            {!peutAjouter && (
              <p className="text-xs text-muted-foreground">
                Merci de compléter les informations et documents requis avant
                d&apos;ajouter au panier.
              </p>
            )}

            {peutAjouter && attenteHumain && (
              <p className="text-xs text-muted-foreground">
                Vérification anti-robot en cours…
              </p>
            )}
          </motion.div>
        </div>

        {/* Barre d'ajout au panier, mobile uniquement, se libère avant le footer */}
        <div className="sticky bottom-0 z-40 -mx-4 mt-8 border-t bg-card/95 p-4 backdrop-blur-md sm:-mx-6 md:hidden lg:-mx-8">
          <motion.div
            whileHover={
              peutAjouter && !envoiEnCours ? { scale: 1.02 } : undefined
            }
            whileTap={
              peutAjouter && !envoiEnCours ? { scale: 0.98 } : undefined
            }
          >
            <Button
              className="w-full cursor-pointer"
              size="lg"
              disabled={!peutAjouter || attenteHumain || envoiEnCours}
              onClick={handleAjouter}
            >
              {envoiEnCours && <Spinner className="size-4" />}
              Ajouter au panier : {prixTotal.toFixed(2)} €
            </Button>
          </motion.div>
        </div>
      </main>

      <Dialog
        open={dialogAttestationsOuvert}
        onOpenChange={setDialogAttestationsOuvert}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Attestations disponibles</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            {attestationsDeCetteCle.map((a) => (
              <label
                key={a.id}
                className="flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm hover:bg-muted"
              >
                <Checkbox
                  checked={selectionAttestations.includes(a.id)}
                  onCheckedChange={() => toggleSelectionAttestation(a.id)}
                />
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <span>{a.nom}</span>
              </label>
            ))}
          </div>

          <DialogFooter>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button
                variant="outline"
                className="cursor-pointer"
                onClick={() => setDialogAttestationsOuvert(false)}
              >
                <X className="size-4" />
                Annuler
              </Button>
            </motion.div>
            <motion.div
              whileHover={
                selectionAttestations.length > 0 ? { scale: 1.03 } : undefined
              }
              whileTap={
                selectionAttestations.length > 0 ? { scale: 0.97 } : undefined
              }
            >
              <Button
                className="cursor-pointer"
                disabled={
                  selectionAttestations.length === 0 || telechargementEnCours
                }
                onClick={handleTelechargerAttestations}
              >
                {telechargementEnCours ? (
                  <Spinner className="size-4" />
                ) : (
                  <Download className="size-4" />
                )}
                Télécharger
              </Button>
            </motion.div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
