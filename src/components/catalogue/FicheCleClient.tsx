"use client";

import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  ArrowLeft,
  ClipboardList,
  Info,
  Mail,
  Minus,
  Plus,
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
import { Spinner } from "@/components/ui/spinner";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
import { getPrixEffectif } from "@/lib/catalogue/prix";
import { useClientConnecte } from "@/hooks/useClientConnecte";
import { AttestationsCle } from "@/components/catalogue/AttestationsCle";
import { PhotoCle } from "@/components/catalogue/PhotoCle";
import { useCaptcha } from "@/components/commun/useCaptcha";
import { verifierHumain } from "@/lib/devis/actions";
import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "@/lib/fichiers/limites";
import { preparerFichier } from "@/lib/fichiers/preparerFichier";
import { cn } from "@/lib/utils";

const ADRESSE_ENVOI = "Cleacode, 98 Bv. Richard Lenoir, 75011 Paris";

const MSG_ECHEC_ENVOI =
  "L'envoi du document a échoué. Vérifiez votre connexion et la taille du fichier, puis réessayez.";

// Le bouton « Ajouter au panier » existe en deux exemplaires (bureau et barre
// mobile) : le second, hors du <form>, s'y rattache grâce à cet identifiant.
const ID_FORMULAIRE = "ajout-cle";

const FORMAT_PRIX = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

function formaterPrix(montant: number) {
  return FORMAT_PRIX.format(montant);
}

type FicheCleClientProps = {
  cle: CleBrevetee;
};

type ChampFichierProps = {
  id: string;
  label: string;
  fichier: File | undefined;
  onChoisir: (e: ChangeEvent<HTMLInputElement>) => void;
};

function ChampFichier({ id, label, fichier, onChoisir }: ChampFichierProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="file"
        required
        accept=".jpg,.jpeg,.png,.pdf"
        aria-describedby={`${id}-aide`}
        className="cursor-pointer"
        onChange={onChoisir}
      />
      <p id={`${id}-aide`} className="text-xs text-muted-foreground">
        JPEG, PNG ou PDF (PDF : {TAILLE_MAX_MO} Mo maximum)
      </p>
      {/* Toujours présent pour que le choix soit annoncé aux lecteurs d'écran */}
      <p
        aria-live="polite"
        className={cn("text-xs text-muted-foreground", !fichier && "sr-only")}
      >
        {fichier ? `Fichier sélectionné : ${fichier.name}` : null}
      </p>
    </div>
  );
}

type BoutonAjouterProps = {
  desactive: boolean;
  enCours: boolean;
  total: number;
  form?: string;
  className?: string;
};

function BoutonAjouter({
  desactive,
  enCours,
  total,
  form,
  className,
}: BoutonAjouterProps) {
  return (
    <Button
      type="submit"
      form={form}
      size="lg"
      disabled={desactive}
      className={cn(
        "cursor-pointer motion-safe:enabled:hover:scale-[1.02] motion-safe:enabled:active:scale-[0.98]",
        className,
      )}
    >
      {enCours && <Spinner className="size-4" />}
      Ajouter au panier : {formaterPrix(total)}
    </Button>
  );
}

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

  const [attestationsDisponibles, setAttestationsDisponibles] = useState<
    Attestation[]
  >([]);

  // Anti-robot : seulement quand la clé exige des fichiers à envoyer
  const { jeton, widget, reinitialiser } = useCaptcha();

  const { estPro: estProfessionnel } = useClientConnecte();
  const prixUnitaire = getPrixEffectif(cle, estProfessionnel);

  const nomCle = `${cle.marquePrincipale} ${cle.modele}`;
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

  const boutonDesactive = !peutAjouter || attenteHumain || envoiEnCours;

  const supplementApplicable =
    aCarteSection && aCarte === false && aSupplementSiPerte
      ? (cle.supplementSansCarte ?? 0)
      : 0;

  const prixTotal = prixUnitaire * quantite + supplementApplicable;

  // Prépare le fichier dès la sélection : image réduite si besoin, PDF trop
  // gros refusé avec un message immédiat. Le champ est vidé en cas de refus.
  async function choisirFichier(
    e: ChangeEvent<HTMLInputElement>,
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

  async function choisirCarte(e: ChangeEvent<HTMLInputElement>) {
    setFichierCarte(await choisirFichier(e));
  }

  async function choisirDocument(
    docId: string,
    e: ChangeEvent<HTMLInputElement>,
  ) {
    const fichier = await choisirFichier(e);
    setFichiers((prev) => {
      const suite = { ...prev };
      if (fichier) suite[docId] = fichier;
      else delete suite[docId];
      return suite;
    });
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
        reinitialiser();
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

      toast.success(`${nomCle} a été ajoutée au panier.`);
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

  // Entrée dans « Numéro de la clé » ou clic sur l'un des deux boutons
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (boutonDesactive) return;
    void handleAjouter();
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Link
        href="/cles-brevetees/catalogue"
        className="mb-6 hidden items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Retour au catalogue
      </Link>
      <div className="grid gap-10 md:grid-cols-2">
        <PhotoCle urlImage={urlImage} nom={nomCle} />

        {/* Infos + formulaire */}
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold text-balance sm:text-3xl">
              {nomCle}
            </h1>
            {cle.marqueAlternative && (
              <p className="text-sm text-muted-foreground">
                {cle.marqueAlternative}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Badge variant="outline">Réf.&nbsp;{cle.reference}</Badge>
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
                    aria-label={`Que signifie le type « ${cle.type.toLowerCase()} » ?`}
                    className="-my-0.5 -ml-1 inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    onClick={() => setTooltipTypeOuvert((o) => !o)}
                  />
                }
              >
                <Info aria-hidden="true" className="size-4" />
              </TooltipTrigger>
              <TooltipContent>
                {cle.type === "PASSE"
                  ? "Clé PASSE : elle peut ouvrir plusieurs serrures différentes avec une seule et même clé (pratique pour un immeuble ou des locaux avec plusieurs accès)."
                  : "Clé INDIVIDUELLE : elle ouvre une seule serrure, propre à votre logement ou local."}
              </TooltipContent>
            </Tooltip>
          </div>
          <p className="text-3xl font-bold text-primary">
            {formaterPrix(prixUnitaire)}
            <span className="ml-1 text-sm font-normal text-muted-foreground">
              / unité
            </span>
          </p>

          {cle.designation && (
            <div className="flex items-start gap-3 rounded-lg border bg-card p-4 text-sm">
              <ClipboardList
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
              />
              <div>
                <h2 className="mb-1 font-semibold">
                  Indication pour aide à l&apos;identification
                </h2>
                <p className="whitespace-pre-line text-muted-foreground">
                  {cle.designation}
                </p>
              </div>
            </div>
          )}

          {aCleModele && (
            <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
              <Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <p>
                Pour cette clé, l&apos;envoi de la <strong>clé modèle</strong>{" "}
                est <strong>obligatoire</strong> par courrier, à l&apos;adresse
                suivante : {ADRESSE_ENVOI}
              </p>
            </div>
          )}

          <form
            id={ID_FORMULAIRE}
            noValidate
            onSubmit={handleSubmit}
            className="flex flex-col gap-6"
          >
            {(aNumeroCle || aCarteSection) && (
              <div className="flex flex-col gap-6 rounded-2xl border bg-card p-6">
                {aNumeroCle && (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="numero-cle">
                      <span>
                        Numéro de la clé <span aria-hidden="true">*</span>
                      </span>
                    </Label>
                    <Input
                      id="numero-cle"
                      required
                      autoComplete="off"
                      spellCheck={false}
                      value={numeroCle}
                      onChange={(e) => setNumeroCle(e.target.value)}
                    />
                  </div>
                )}

                {aNumeroCle && aCarteSection && <Separator />}

                {aCarteSection && (
                  <div className="flex flex-col gap-4">
                    <h2
                      id="titre-carte-propriete"
                      className="text-sm font-semibold"
                    >
                      Carte de propriété
                    </h2>
                    <RadioGroup
                      aria-labelledby="titre-carte-propriete"
                      value={aCarte === null ? "" : aCarte ? "oui" : "non"}
                      onValueChange={(val) => setACarte(val === "oui")}
                    >
                      <label className="flex cursor-pointer items-center gap-2 text-sm">
                        <RadioGroupItem value="oui" />
                        J&apos;ai ma carte de propriété
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-sm">
                        <RadioGroupItem value="non" />
                        <span>
                          Je n&apos;ai pas ma carte de propriété
                          {aSupplementSiPerte && cle.supplementSansCarte ? (
                            <>
                              {" "}
                              <span className="text-xs whitespace-nowrap text-muted-foreground">
                                (+{formaterPrix(cle.supplementSansCarte)})
                              </span>
                            </>
                          ) : null}
                        </span>
                      </label>
                    </RadioGroup>

                    {aCarte === true && (
                      <ChampFichier
                        id="fichier-carte"
                        label="Carte de propriété"
                        fichier={fichierCarte}
                        onChoisir={choisirCarte}
                      />
                    )}

                    {aCarte === false && (
                      <div className="flex flex-col gap-6">
                        {attestationsDeCetteCle.length > 0 && (
                          <AttestationsCle
                            attestations={attestationsDeCetteCle}
                            reference={cle.reference}
                          />
                        )}

                        {documentsDossier.map((doc) => (
                          <ChampFichier
                            key={doc.id}
                            id={doc.id}
                            label={doc.label}
                            fichier={fichiers[doc.id]}
                            onChoisir={(e) => choisirDocument(doc.id, e)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {aCarteSection && aCarte !== null && widget}

            <section
              aria-labelledby="titre-recapitulatif"
              className="rounded-lg border bg-card p-4 text-sm"
            >
              <h2 id="titre-recapitulatif" className="sr-only">
                Récapitulatif
              </h2>
              <dl className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">
                    {nomCle} × {quantite}
                  </dt>
                  <dd>{formaterPrix(prixUnitaire * quantite)}</dd>
                </div>
                {supplementApplicable > 0 && (
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">
                      Supplément absence de carte
                    </dt>
                    <dd>{formaterPrix(supplementApplicable)}</dd>
                  </div>
                )}
                <div className="mt-1 flex items-center justify-between border-t pt-2.5 font-semibold">
                  <dt>Total</dt>
                  <dd className="text-primary">{formaterPrix(prixTotal)}</dd>
                </div>
              </dl>
            </section>

            <div className="flex items-center gap-4">
              <div
                role="group"
                aria-label="Quantité"
                className="flex items-center gap-2"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Diminuer la quantité"
                  className="cursor-pointer motion-safe:hover:scale-110 motion-safe:active:scale-95"
                  onClick={() => setQuantite((q) => Math.max(1, q - 1))}
                >
                  <Minus aria-hidden="true" className="size-4" />
                </Button>
                <output className="w-8 text-center tabular-nums">
                  {quantite}
                </output>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Augmenter la quantité"
                  className="cursor-pointer motion-safe:hover:scale-110 motion-safe:active:scale-95"
                  onClick={() => setQuantite((q) => q + 1)}
                >
                  <Plus aria-hidden="true" className="size-4" />
                </Button>
              </div>
              <BoutonAjouter
                desactive={boutonDesactive}
                enCours={envoiEnCours}
                total={prixTotal}
                className="hidden flex-1 md:inline-flex"
              />
            </div>
            {!peutAjouter && (
              <p className="text-xs text-pretty text-muted-foreground">
                Merci de compléter les informations et documents requis avant
                d&apos;ajouter au panier.
              </p>
            )}

            {peutAjouter && attenteHumain && (
              <p
                role="status"
                className="text-xs text-pretty text-muted-foreground"
              >
                Vérification anti-robot en cours…
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Barre d'ajout au panier, mobile uniquement, se libère avant le footer */}
      <div className="sticky bottom-0 z-40 -mx-4 mt-8 border-t bg-card/95 p-4 backdrop-blur-md sm:-mx-6 md:hidden">
        <BoutonAjouter
          form={ID_FORMULAIRE}
          desactive={boutonDesactive}
          enCours={envoiEnCours}
          total={prixTotal}
          className="w-full"
        />
      </div>
    </main>
  );
}
