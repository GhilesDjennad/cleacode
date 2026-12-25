"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useId,
  useRef,
  type ChangeEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Crop,
  ImageOff,
  ImageUp,
  Trash2,
  TriangleAlert,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  TEXTES_ALERTES,
  type Alerte,
  type AttestationProposee,
  type ChampVerifie,
  type ErreursSaisie,
  type SaisieCle,
  type TypeCle,
} from "@/lib/admin/reglesCatalogue";
import { cn } from "@/lib/utils";

// Les champs du panneau d'une clé, section par section. L'état vit dans le
// panneau ; chaque section affiche la saisie et signale ses changements.

export type Suggestions = { marques: string[]; delais: string[] };

type PropsSection = {
  saisie: SaisieCle;
  modifier: (changement: Partial<SaisieCle>) => void;
  erreurs: ErreursSaisie;
  // L'identifiant d'un champ, pour son libellé et pour y porter le focus
  idDe: (champ: ChampVerifie | "type") => string;
};

// --- La clé ---

const TYPES: { valeur: TypeCle; titre: string; effet: string }[] = [
  {
    valeur: "INDIVIDUELLE",
    titre: "Individuelle",
    effet: "Ouvre une seule serrure, propre au logement ou au local du client.",
  },
  {
    valeur: "PASSE",
    titre: "Passe",
    effet:
      "Ouvre plusieurs serrures différentes, par exemple les accès d'un immeuble.",
  },
];

export function SectionCle({
  saisie,
  modifier,
  erreurs,
  idDe,
  nouvelle,
  suggestions,
  champReference,
  onReferenceQuittee,
}: PropsSection & {
  nouvelle: boolean;
  suggestions: Suggestions;
  // Le premier champ d'une nouvelle clé, qui reçoit le focus à l'ouverture
  champReference: RefObject<HTMLInputElement | null>;
  onReferenceQuittee: () => void;
}) {
  const idMarques = `${idDe("marquePrincipale")}-liste`;
  return (
    <Section titre="La clé">
      <div className="grid gap-4 @lg/panneau:grid-cols-2">
        {nouvelle ? (
          <Champ
            id={idDe("reference")}
            libelle="Référence"
            aide="Lettres et chiffres, sans espace. Elle ne pourra plus être modifiée."
            erreur={erreurs.reference}
            className="@lg/panneau:col-span-2"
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
              spellCheck={false}
              className="h-9 uppercase @lg/panneau:max-w-60"
            />
          </Champ>
        ) : null}
        <Champ
          id={idDe("marquePrincipale")}
          libelle="Marque"
          erreur={erreurs.marquePrincipale}
        >
          <Input
            {...decrit(idDe("marquePrincipale"), {
              erreur: erreurs.marquePrincipale,
            })}
            value={saisie.marquePrincipale}
            onChange={(evenement) =>
              modifier({ marquePrincipale: evenement.target.value })
            }
            list={idMarques}
            autoComplete="off"
            className="h-9"
          />
        </Champ>
        <Champ
          id={idDe("marqueAlternative")}
          libelle="Autre marque"
          facultatif
          aide="Le nom sous lequel la clé est aussi connue."
          erreur={erreurs.marqueAlternative}
        >
          <Input
            {...decrit(idDe("marqueAlternative"), {
              aide: true,
              erreur: erreurs.marqueAlternative,
            })}
            value={saisie.marqueAlternative}
            onChange={(evenement) =>
              modifier({ marqueAlternative: evenement.target.value })
            }
            list={idMarques}
            autoComplete="off"
            className="h-9"
          />
        </Champ>
        <datalist id={idMarques}>
          {suggestions.marques.map((marque) => (
            <option key={marque} value={marque} />
          ))}
        </datalist>
        <Champ
          id={idDe("modele")}
          libelle="Modèle"
          erreur={erreurs.modele}
          className="@lg/panneau:col-span-2"
        >
          <Input
            {...decrit(idDe("modele"), { erreur: erreurs.modele })}
            value={saisie.modele}
            onChange={(evenement) =>
              modifier({ modele: evenement.target.value })
            }
            autoComplete="off"
            className="h-9"
          />
        </Champ>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Type</legend>
        <div className="mt-2 grid gap-2 @lg/panneau:grid-cols-2">
          {TYPES.map((type) => (
            <label
              key={type.valeur}
              className="flex cursor-pointer items-start gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-muted/40 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name={idDe("type")}
                value={type.valeur}
                checked={saisie.type === type.valeur}
                onChange={() => modifier({ type: type.valeur })}
                aria-labelledby={`${idDe("type")}-${type.valeur}`}
                aria-describedby={`${idDe("type")}-${type.valeur}-effet`}
                className="mt-0.5 size-4 shrink-0 accent-primary outline-none"
              />
              <span className="text-sm">
                <span
                  id={`${idDe("type")}-${type.valeur}`}
                  className="block font-medium"
                >
                  {type.titre}
                </span>
                <span
                  id={`${idDe("type")}-${type.valeur}-effet`}
                  className="mt-0.5 block text-pretty text-muted-foreground"
                >
                  {type.effet}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </Section>
  );
}

// --- Prix et délai ---

export function SectionPrix({
  saisie,
  modifier,
  erreurs,
  idDe,
  alertes,
  suggestions,
}: PropsSection & { alertes: Alerte[]; suggestions: Suggestions }) {
  const idDelais = `${idDe("delaiLivraison")}-liste`;
  const prixProEleve = alertes.includes("prix-pro-eleve");
  return (
    <Section titre="Prix et délai">
      <div className="grid gap-4 @lg/panneau:grid-cols-2 @2xl/panneau:grid-cols-3">
        <ChampMontant
          id={idDe("prix")}
          libelle="Prix public"
          valeur={saisie.prix}
          onChange={(prix) => modifier({ prix })}
          erreur={erreurs.prix}
        />
        <ChampMontant
          id={idDe("prixPro")}
          libelle="Prix pro"
          facultatif
          aide="Pour les clients pros connectés. Vide&nbsp;: le prix public."
          valeur={saisie.prixPro}
          onChange={(prixPro) => modifier({ prixPro })}
          erreur={erreurs.prixPro}
          avertissement={
            prixProEleve ? TEXTES_ALERTES["prix-pro-eleve"] : undefined
          }
        />
        <Champ
          id={idDe("delaiLivraison")}
          libelle="Délai de livraison"
          facultatif
          aide="Affiché sur la fiche, par exemple «&nbsp;10&nbsp;jours ouvrés&nbsp;»."
          erreur={erreurs.delaiLivraison}
          className="@lg/panneau:col-span-2 @2xl/panneau:col-span-1"
        >
          <Input
            {...decrit(idDe("delaiLivraison"), {
              aide: true,
              erreur: erreurs.delaiLivraison,
            })}
            value={saisie.delaiLivraison}
            onChange={(evenement) =>
              modifier({ delaiLivraison: evenement.target.value })
            }
            list={idDelais}
            autoComplete="off"
            className="h-9"
          />
          <datalist id={idDelais}>
            {suggestions.delais.map((delai) => (
              <option key={delai} value={delai} />
            ))}
          </datalist>
        </Champ>
      </div>
    </Section>
  );
}

// --- Ce que le client doit fournir ---

export function SectionClient({
  saisie,
  modifier,
  erreurs,
  idDe,
  attestations,
  ancienneOption,
}: PropsSection & {
  // null : la liste n'a pas pu être lue
  attestations: AttestationProposee[] | null;
  // L'ancienne option n'est montrée qu'aux clés qui l'ont encore
  ancienneOption: boolean;
}) {
  const nombreLiees = saisie.attestations.length;
  return (
    <Section
      titre="Ce que le client doit fournir"
      description="La fiche de la clé le demande au client avant l'ajout au panier."
    >
      <ul className="divide-y rounded-xl border bg-card">
        <li className="p-3">
          <CaseOption
            coche={saisie.numeroCle}
            onChange={(numeroCle) => modifier({ numeroCle })}
            titre="Numéro de la clé"
            effet="Le client saisit le numéro gravé sur sa clé."
          />
        </li>
        <li className="p-3">
          <CaseOption
            coche={saisie.carte}
            onChange={(carte) => modifier({ carte })}
            titre="Carte de propriété ou justificatifs"
            effet="Le client joint la photo de sa carte. S'il ne l'a pas, il joint les justificatifs demandés et les attestations cochées ici."
          />
          {saisie.carte ? (
            <div className="mt-4 ml-7 flex flex-col gap-5 border-l-2 pl-4">
              <ChampMontant
                id={idDe("supplementSansCarte")}
                libelle="Supplément si le client n'a pas sa carte"
                facultatif
                aide="Ajouté au total de sa commande. Vide&nbsp;: aucun supplément."
                valeur={saisie.supplementSansCarte}
                onChange={(supplementSansCarte) =>
                  modifier({ supplementSansCarte })
                }
                erreur={erreurs.supplementSansCarte}
                className="@lg/panneau:max-w-60"
              />
              <ChoixAttestations
                attestations={attestations}
                liees={saisie.attestations}
                onChange={(liees) => modifier({ attestations: liees })}
              />
            </div>
          ) : nombreLiees > 0 ? (
            <Avertissement className="mt-3 ml-7">
              {nombreLiees === 1
                ? "Une attestation est liée à cette clé, mais elle n'est proposée au client qu'avec cette option."
                : `${nombreLiees} attestations sont liées à cette clé, mais elles ne sont proposées au client qu'avec cette option.`}
            </Avertissement>
          ) : null}
        </li>
        <li className="p-3">
          <CaseOption
            coche={saisie.cleModele}
            onChange={(cleModele) => modifier({ cleModele })}
            titre="Clé modèle à envoyer"
            effet="La fiche prévient le client qu'il doit envoyer sa clé par courrier."
          />
        </li>
        {ancienneOption ? (
          <li className="p-3">
            <CaseOption
              coche={saisie.ancienNumeroCarte}
              onChange={(ancienNumeroCarte) => modifier({ ancienNumeroCarte })}
              titre="Ancienne option «&nbsp;N°&nbsp;de carte ou justificatifs&nbsp;»"
              effet="Le site ne s'en sert plus&nbsp;: décochez-la pour la retirer."
            />
          </li>
        ) : null}
      </ul>
    </Section>
  );
}

function ChoixAttestations({
  attestations,
  liees,
  onChange,
}: {
  attestations: AttestationProposee[] | null;
  liees: string[];
  onChange: (liees: string[]) => void;
}) {
  if (attestations === null) {
    return (
      <Avertissement>
        La liste des attestations n&apos;a pas pu être chargée&nbsp;: celles de
        cette clé restent inchangées.
      </Avertissement>
    );
  }
  return (
    <fieldset>
      <legend className="text-sm font-medium">
        Attestations proposées au client sans carte
      </legend>
      {attestations.length === 0 ? (
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Aucune attestation pour l&apos;instant.{" "}
          <Link
            href="/admin/attestations"
            target="_blank"
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            Ajouter une attestation
            <span className="sr-only"> (nouvel onglet)</span>
          </Link>
        </p>
      ) : (
        <div className="mt-2 grid gap-x-4 gap-y-2.5 @lg/panneau:grid-cols-2">
          {attestations.map((attestation) => (
            <label
              key={attestation.id}
              className="flex cursor-pointer items-start gap-2 text-sm"
            >
              <input
                type="checkbox"
                checked={liees.includes(attestation.id)}
                onChange={(evenement) =>
                  onChange(
                    evenement.target.checked
                      ? [...liees, attestation.id]
                      : liees.filter((id) => id !== attestation.id),
                  )
                }
                className="mt-0.5 size-4 shrink-0 accent-primary"
              />
              <span className="text-pretty">{attestation.nom}</span>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

// --- Sur la fiche du site ---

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

export function SectionFiche({
  saisie,
  modifier,
  erreurs,
  idDe,
  photo,
}: PropsSection & { photo: PropsPhoto }) {
  return (
    <Section titre="Sur la fiche du site">
      <ChampPhoto {...photo} />
      <Champ
        id={idDe("designation")}
        libelle="Désignation"
        facultatif
        aide="Affichée sous «&nbsp;Indication pour aide à l'identification&nbsp;». Une indication par ligne."
        erreur={erreurs.designation}
      >
        <Textarea
          {...decrit(idDe("designation"), {
            aide: true,
            erreur: erreurs.designation,
          })}
          value={saisie.designation}
          onChange={(evenement) =>
            modifier({ designation: evenement.target.value })
          }
          rows={4}
          className="min-h-24"
        />
      </Champ>
    </Section>
  );
}

function ChampPhoto({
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
            <Image
              src={urlAffichee}
              alt="Photo actuelle"
              fill
              sizes="144px"
              className="object-contain p-2"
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

function Section({
  titre,
  description,
  children,
}: {
  titre: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h3 className="font-semibold">{titre}</h3>
        {description ? (
          <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

type PropsChamp = {
  id: string;
  libelle: ReactNode;
  facultatif?: boolean;
  aide?: ReactNode;
  erreur?: string;
  avertissement?: string;
  className?: string;
  children: ReactNode;
};

function Champ({
  id,
  libelle,
  facultatif,
  aide,
  erreur,
  avertissement,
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
      {avertissement ? (
        <Avertissement id={`${id}-avertissement`} className="text-xs">
          {avertissement}
        </Avertissement>
      ) : null}
    </div>
  );
}

// Les attributs qui relient un champ à son aide et à son erreur
function decrit(
  id: string,
  {
    aide = false,
    erreur,
    avertissement = false,
  }: { aide?: boolean; erreur?: string; avertissement?: boolean },
) {
  const decrivent = [
    erreur ? `${id}-erreur` : null,
    aide ? `${id}-aide` : null,
    avertissement ? `${id}-avertissement` : null,
  ]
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
          {...decrit(id, {
            aide: Boolean(champ.aide),
            erreur: champ.erreur,
            avertissement: Boolean(champ.avertissement),
          })}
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

// Le nom de la case est son titre ; ce qu'elle change pour le client la décrit
function CaseOption({
  coche,
  onChange,
  titre,
  effet,
}: {
  coche: boolean;
  onChange: (coche: boolean) => void;
  titre: string;
  effet: string;
}) {
  const id = useId();
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={coche}
        onChange={(evenement) => onChange(evenement.target.checked)}
        aria-labelledby={`${id}-titre`}
        aria-describedby={`${id}-effet`}
        className="mt-0.5 size-4 shrink-0 accent-primary"
      />
      <span className="text-sm">
        <span id={`${id}-titre`} className="block font-medium">
          {titre}
        </span>
        <span
          id={`${id}-effet`}
          className="mt-0.5 block text-pretty text-muted-foreground"
        >
          {effet}
        </span>
      </span>
    </label>
  );
}

function Avertissement({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      className={cn(
        "flex items-start gap-2 text-sm text-pretty text-warning",
        className,
      )}
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
