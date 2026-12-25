"use client";

import {
  useId,
  useRef,
  type ChangeEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Crop, ImageOff, ImageUp, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { pluriel } from "@/lib/admin/filtresCatalogueFord";
import {
  lireReferencesFord,
  type ChampVerifie,
  type ErreursSaisie,
  type SaisieCleFord,
} from "@/lib/admin/reglesCatalogueFord";
import { cn } from "@/lib/utils";

// Les champs du panneau d'une clé FORD. L'état vit dans le panneau ; les
// champs affichent la saisie et signalent ses changements.

type PropsChamps = {
  saisie: SaisieCleFord;
  modifier: (changement: Partial<SaisieCleFord>) => void;
  erreurs: ErreursSaisie;
  // L'identifiant d'un champ, pour son libellé et pour y porter le focus
  idDe: (champ: ChampVerifie) => string;
  champReference: RefObject<HTMLInputElement | null>;
  onReferenceQuittee: () => void;
};

export function ChampsCleFord({
  saisie,
  modifier,
  erreurs,
  idDe,
  champReference,
  onReferenceQuittee,
}: PropsChamps) {
  return (
    <>
      <div className="grid gap-4 @lg/panneau:grid-cols-[minmax(0,1fr)_11rem]">
        <Champ
          id={idDe("reference")}
          libelle="Référence Cleacode"
          aide="Reprise sur les commandes et les factures. Lettres et chiffres, sans espace."
          erreur={erreurs.reference}
        >
          <Input
            ref={champReference}
            {...decrit(idDe("reference"), {
              aide: true,
              erreur: erreurs.reference,
            })}
            value={saisie.reference}
            onChange={(evenement) =>
              modifier({ reference: evenement.target.value })
            }
            onBlur={onReferenceQuittee}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="h-9 tabular-nums"
          />
        </Champ>
        <ChampMontant
          id={idDe("prix")}
          libelle="Prix unitaire"
          aide="Les commandes passées gardent leur prix."
          valeur={saisie.prix}
          onChange={(prix) => modifier({ prix })}
          erreur={erreurs.prix}
        />
      </div>

      <Champ
        id={idDe("titre")}
        libelle="Titre"
        facultatif
        aide="Une courte description, par exemple les véhicules concernés."
        erreur={erreurs.titre}
      >
        <Input
          {...decrit(idDe("titre"), { aide: true, erreur: erreurs.titre })}
          value={saisie.titre}
          onChange={(evenement) => modifier({ titre: evenement.target.value })}
          autoComplete="off"
          className="h-9"
        />
      </Champ>

      <ChampReferencesFord
        id={idDe("referencesFord")}
        valeur={saisie.referencesFord}
        onChange={(referencesFord) => modifier({ referencesFord })}
        erreur={erreurs.referencesFord}
      />
    </>
  );
}

type PropsReferences = {
  id: string;
  valeur: string;
  onChange: (valeur: string) => void;
  erreur?: string;
};

// Une zone de texte, où l'on peut coller une liste telle quelle. Dès qu'il y
// a plusieurs références, l'aperçu montre ce qui sera enregistré : les
// références une à une, doublons écartés.
function ChampReferencesFord({
  id,
  valeur,
  onChange,
  erreur,
}: PropsReferences) {
  const { references, doublons } = lireReferencesFord(valeur);
  const apercu = references.length > 1 || doublons > 0;
  const decrivent = [
    erreur ? `${id}-erreur` : null,
    `${id}-aide`,
    apercu ? `${id}-apercu` : null,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Champ
      id={id}
      libelle="Références Ford"
      aide="Une par ligne, ou séparées par des virgules : vous pouvez coller une liste."
      erreur={erreur}
      complement={
        apercu ? (
          <div className="mt-1 flex flex-col gap-1.5">
            <p id={`${id}-apercu`} className="text-xs font-medium">
              {pluriel(references.length, "référence")}
              {doublons > 0
                ? `, ${pluriel(doublons, "doublon écarté", "doublons écartés")}`
                : null}
            </p>
            <ul aria-hidden="true" className="flex flex-wrap gap-1.5">
              {references.map((reference) => (
                <li
                  key={reference}
                  className="inline-flex h-6 max-w-full items-center rounded-md bg-muted px-2 text-xs tabular-nums"
                >
                  <span className="truncate">{reference}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null
      }
    >
      <Textarea
        id={id}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={decrivent}
        value={valeur}
        onChange={(evenement) => onChange(evenement.target.value)}
        rows={4}
        autoComplete="off"
        spellCheck={false}
        className="min-h-24 tabular-nums"
      />
    </Champ>
  );
}

// --- Photo ---

type PropsPhoto = {
  // L'adresse de la photo enregistrée
  urlEnregistree: string | null;
  // L'aperçu de la nouvelle photo recadrée, pas encore envoyée
  apercu: string | null;
  // La photo enregistrée sera retirée à l'enregistrement de la clé
  retiree: boolean;
  erreur: string | null;
  onChoisir: (fichier: File) => void;
  onRecadrer: () => void;
  onRetirer: () => void;
  onAnnuler: () => void;
};

export function ChampPhoto({
  urlEnregistree,
  apercu,
  retiree,
  erreur,
  onChoisir,
  onRecadrer,
  onRetirer,
  onAnnuler,
}: PropsPhoto) {
  const champFichier = useRef<HTMLInputElement>(null);
  const idTitre = useId();
  const urlAffichee = retiree ? null : urlEnregistree;
  const aUnePhoto = Boolean(apercu ?? urlAffichee);
  const annulable = apercu !== null || retiree;

  function choisir(evenement: ChangeEvent<HTMLInputElement>) {
    const fichier = evenement.target.files?.[0];
    // Vidé tout de suite : choisir à nouveau le même fichier rouvre le recadrage
    evenement.target.value = "";
    if (fichier) onChoisir(fichier);
  }

  return (
    <div role="group" aria-labelledby={idTitre} className="flex flex-col gap-2">
      <p id={idTitre} className="text-sm font-medium">
        Photo
      </p>
      <div className="flex flex-wrap items-start gap-4">
        <div className="relative size-36 shrink-0 overflow-hidden rounded-xl border bg-white">
          {apercu ? (
            // eslint-disable-next-line @next/next/no-img-element -- aperçu local (URL.createObjectURL), que next/image ne sait pas optimiser
            <img
              src={apercu}
              alt="Nouvelle photo, pas encore enregistrée"
              className="size-full object-contain p-2"
            />
          ) : urlAffichee ? (
            // eslint-disable-next-line @next/next/no-img-element -- les photos viennent du bucket ou d'anciens chemins : next/image demanderait de déclarer chaque adresse
            <img
              src={urlAffichee}
              alt="Photo actuelle"
              className="size-full object-contain p-2"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-muted/50 text-muted-foreground">
              <ImageOff className="size-6" aria-hidden="true" />
              <span className="text-xs">Aucune photo</span>
            </div>
          )}
        </div>
        {/* Trop étroit pour les boutons (téléphone) : tout passe sous la photo */}
        <div className="flex min-w-54 flex-1 flex-col items-start gap-2">
          <input
            ref={champFichier}
            type="file"
            accept="image/jpeg,image/png"
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
            onChange={choisir}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => champFichier.current?.click()}
            >
              <ImageUp aria-hidden="true" />
              {aUnePhoto ? "Changer la photo" : "Ajouter une photo"}
            </Button>
            {aUnePhoto ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRecadrer}
              >
                <Crop aria-hidden="true" />
                Recadrer
              </Button>
            ) : null}
            {/* Un seul bouton qui change de rôle : le focus reste dessus */}
            {annulable || urlEnregistree ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={annulable ? onAnnuler : onRetirer}
              >
                {annulable && urlEnregistree ? (
                  <>
                    <Undo2 aria-hidden="true" />
                    Garder l&apos;ancienne photo
                  </>
                ) : (
                  <>
                    <Trash2 aria-hidden="true" />
                    Retirer la photo
                  </>
                )}
              </Button>
            ) : null}
          </div>
          <p
            aria-live="polite"
            className="text-xs text-pretty text-muted-foreground"
          >
            {apercu
              ? "La nouvelle photo sera envoyée à l'enregistrement de la clé."
              : retiree
                ? "La photo sera retirée à l'enregistrement de la clé."
                : "JPEG ou PNG. Vous pourrez la recadrer avant de l'enregistrer."}
          </p>
          {erreur ? (
            <p
              role="alert"
              className="text-xs font-medium text-pretty text-destructive"
            >
              {erreur}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// --- Briques ---

type PropsChamp = {
  id: string;
  libelle: ReactNode;
  facultatif?: boolean;
  aide?: ReactNode;
  erreur?: string;
  // Ce qui suit l'aide (l'aperçu des références Ford)
  complement?: ReactNode;
  className?: string;
  children: ReactNode;
};

function Champ({
  id,
  libelle,
  facultatif,
  aide,
  erreur,
  complement,
  className,
  children,
}: PropsChamp) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="block leading-snug">
        {libelle}
        {facultatif ? (
          <span className="font-normal text-muted-foreground">
            {" "}
            (facultatif)
          </span>
        ) : null}
      </Label>
      {children}
      {erreur ? (
        <p
          id={`${id}-erreur`}
          className="text-xs font-medium text-pretty text-destructive"
        >
          {erreur}
        </p>
      ) : null}
      {aide ? (
        <p
          id={`${id}-aide`}
          className="text-xs text-pretty text-muted-foreground"
        >
          {aide}
        </p>
      ) : null}
      {complement}
    </div>
  );
}

// Les attributs qui relient un champ à son aide et à son erreur
function decrit(
  id: string,
  { aide = false, erreur }: { aide?: boolean; erreur?: string },
) {
  const decrivent = [erreur ? `${id}-erreur` : null, aide ? `${id}-aide` : null]
    .filter(Boolean)
    .join(" ");
  return {
    id,
    "aria-invalid": erreur ? true : undefined,
    "aria-describedby": decrivent || undefined,
  };
}

type PropsMontant = Omit<PropsChamp, "children"> & {
  valeur: string;
  onChange: (valeur: string) => void;
};

function ChampMontant({ id, valeur, onChange, ...champ }: PropsMontant) {
  return (
    <Champ
      id={id}
      {...champ}
      libelle={
        <>
          {champ.libelle}
          <span className="sr-only"> en euros</span>
        </>
      }
    >
      <div className="relative">
        <Input
          {...decrit(id, { aide: Boolean(champ.aide), erreur: champ.erreur })}
          value={valeur}
          onChange={(evenement) => onChange(evenement.target.value)}
          inputMode="decimal"
          autoComplete="off"
          className="h-9 pr-8 tabular-nums"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground"
        >
          €
        </span>
      </div>
    </Champ>
  );
}
