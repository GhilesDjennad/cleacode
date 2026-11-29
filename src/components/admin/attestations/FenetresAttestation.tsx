"use client";

import { useRouter } from "next/navigation";
import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  ChevronDown,
  ExternalLink,
  FileText,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { DepotPdf } from "@/components/admin/attestations/DepotPdf";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  clesConcernees,
  clesTriees,
  consequenceSuppression,
  nomDepuisFichier,
} from "@/lib/admin/affichageAttestations";
import type { AttestationAvecCles, CleLiee } from "@/lib/admin/attestations";
import {
  creerAttestation,
  modifierAttestation,
  supprimerAttestation,
  uploaderAttestation,
} from "@/lib/attestations/actions";
import { getUrlPubliqueAttestation } from "@/lib/attestations/images";
import { cn } from "@/lib/utils";

// Ajouter et modifier passent par la même fenêtre. Son contenu n'existe que
// pendant qu'elle est ouverte : chaque ouverture repart d'un formulaire neuf.

export function AjouterAttestation() {
  return (
    <FenetreAttestation bouton={<Button />}>
      <Plus aria-hidden="true" />
      Ajouter une attestation
    </FenetreAttestation>
  );
}

export function ModifierAttestation({
  attestation,
}: {
  attestation: AttestationAvecCles;
}) {
  return (
    <FenetreAttestation
      attestation={attestation}
      bouton={<Button variant="outline" size="sm" />}
    >
      <Pencil aria-hidden="true" />
      Modifier<span className="sr-only"> {attestation.nom}</span>
    </FenetreAttestation>
  );
}

type PropsFenetre = {
  // Absente : nouvelle attestation
  attestation?: AttestationAvecCles;
  // Le bouton qui ouvre la fenêtre ; son contenu en enfants
  bouton: ReactElement;
  children: ReactNode;
};

function FenetreAttestation({ attestation, bouton, children }: PropsFenetre) {
  const [ouverte, setOuverte] = useState(false);
  // Pendant un envoi, Échap et le clic à côté ne ferment pas la fenêtre
  const [occupee, setOccupee] = useState(false);

  return (
    <Dialog
      open={ouverte}
      onOpenChange={(etat) => {
        if (!occupee) setOuverte(etat);
      }}
    >
      <DialogTrigger render={bouton}>{children}</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
      >
        <Formulaire
          attestation={attestation}
          onOccupee={setOccupee}
          onFermer={() => setOuverte(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

type Etape = "saisie" | "envoi" | "enregistrement";

type PropsFormulaire = {
  attestation?: AttestationAvecCles;
  onOccupee: (occupee: boolean) => void;
  onFermer: () => void;
};

function Formulaire({ attestation, onOccupee, onFermer }: PropsFormulaire) {
  const router = useRouter();
  const idNom = useId();
  const champNom = useRef<HTMLInputElement>(null);
  const champFichier = useRef<HTMLInputElement>(null);
  const [nom, setNom] = useState(attestation?.nom ?? "");
  // Le nom proposé d'après le fichier : il suit le fichier tant que l'admin
  // ne l'a pas changé lui-même
  const [nomPropose, setNomPropose] = useState<string | null>(null);
  const [fichier, setFichier] = useState<File | null>(null);
  const [erreurs, setErreurs] = useState<{ nom?: string; fichier?: string }>(
    {},
  );
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [etape, setEtape] = useState<Etape>("saisie");
  const occupe = etape !== "saisie";
  // La suppression se confirme dans la même fenêtre, à la place du formulaire
  // (sans fenêtre par-dessus la fenêtre) ; le formulaire garde sa saisie
  const [suppression, setSuppression] = useState(false);
  const [retourDeSuppression, setRetourDeSuppression] = useState(false);

  function choisirFichier(nouveau: File | null) {
    setFichier(nouveau);
    setErreurs((actuelles) => ({ ...actuelles, fichier: undefined }));
    if (!nouveau || attestation || (nom.trim() !== "" && nom !== nomPropose))
      return;
    const propose = nomDepuisFichier(nouveau.name);
    setNom(propose);
    setNomPropose(propose);
    setErreurs((actuelles) => ({ ...actuelles, nom: undefined }));
  }

  // Le PDF part d'abord : son chemin dans le stockage, ou null (message affiché)
  async function envoyerPdf(pdf: File) {
    setEtape("envoi");
    const envoi = await uploaderAttestation(pdf);
    if (envoi.success && envoi.chemin) return envoi.chemin;
    const message = envoi.success ? undefined : envoi.message;
    setErreurEnvoi(
      message ?? "Le PDF n'a pas pu être envoyé. Réessayez dans un instant.",
    );
    return null;
  }

  function echec(message?: string) {
    setErreurEnvoi(
      message ?? "L'enregistrement n'a pas abouti. Réessayez dans un instant.",
    );
    return false;
  }

  async function creer(nomPropre: string, pdf: File) {
    const chemin = await envoyerPdf(pdf);
    if (!chemin) return false;
    setEtape("enregistrement");
    const resultat = await creerAttestation(nomPropre, chemin);
    if (!resultat.success) return echec(resultat.message);
    toast.success(
      `Attestation « ${nomPropre} » ajoutée. Associez-la aux clés concernées depuis le catalogue.`,
    );
    return true;
  }

  async function modifier(existante: AttestationAvecCles, nomPropre: string) {
    const chemin = fichier ? await envoyerPdf(fichier) : undefined;
    if (chemin === null) return false;
    setEtape("enregistrement");
    // L'ancien fichier n'est retiré du stockage que s'il est remplacé
    const resultat = await modifierAttestation(
      existante.id,
      nomPropre,
      chemin,
      chemin ? existante.cheminFichier : undefined,
    );
    if (!resultat.success) return echec(resultat.message);
    toast.success(
      chemin
        ? messagePdfRemplace(nomPropre, existante.cles.length)
        : `Attestation renommée « ${nomPropre} ».`,
    );
    return true;
  }

  async function enregistrer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (occupe) return;
    const nomPropre = nom.trim();
    const manqueFichier = !attestation && !fichier;
    setErreurs({
      fichier: manqueFichier
        ? "Choisissez le PDF de l'attestation."
        : undefined,
      nom: nomPropre ? undefined : "Donnez un nom à l'attestation.",
    });
    setErreurEnvoi(null);
    if (manqueFichier) {
      champFichier.current?.focus();
      return;
    }
    if (!nomPropre) {
      champNom.current?.focus();
      return;
    }
    // Rien n'a changé : la fenêtre se ferme simplement
    if (attestation && !fichier && nomPropre === attestation.nom) {
      onFermer();
      return;
    }

    onOccupee(true);
    try {
      let reussi = false;
      if (attestation) reussi = await modifier(attestation, nomPropre);
      else if (fichier) reussi = await creer(nomPropre, fichier);
      if (reussi) {
        onFermer();
        router.refresh();
      }
    } catch {
      // Réseau coupé, fichier refusé par l'hébergeur (trop lourd)…
      setErreurEnvoi(
        "L'envoi n'a pas abouti. Vérifiez votre connexion, puis réessayez.",
      );
    } finally {
      setEtape("saisie");
      onOccupee(false);
    }
  }

  const libelleEnvoi = {
    saisie: attestation ? "Enregistrer" : "Ajouter l'attestation",
    envoi: "Envoi du PDF…",
    enregistrement: "Enregistrement…",
  }[etape];
  const usage = attestation ? clesConcernees(attestation.cles) : null;

  if (attestation && suppression) {
    return (
      <ConfirmationSuppression
        attestation={attestation}
        onAnnuler={() => {
          setSuppression(false);
          setRetourDeSuppression(true);
        }}
        onOccupee={onOccupee}
        onSupprimee={onFermer}
      />
    );
  }

  return (
    <form onSubmit={enregistrer} noValidate className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>
          {attestation ? "Modifier l'attestation" : "Ajouter une attestation"}
        </DialogTitle>
        <DialogDescription>
          {!attestation ? (
            "Le modèle PDF que vos clients téléchargent, remplissent et joignent à leur commande."
          ) : usage ? (
            <>
              Demandée pour {usage}&nbsp;: leur fiche propose ce PDF à vos
              clients.
            </>
          ) : (
            "Aucune clé ne la demande pour l'instant."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-5 py-1">
        {attestation ? <PdfEnLigne attestation={attestation} /> : null}
        <DepotPdf
          ref={champFichier}
          titre={attestation ? "Remplacer le PDF" : "Fichier PDF"}
          facultatif={Boolean(attestation)}
          fichier={fichier}
          onFichier={choisirFichier}
          erreur={erreurs.fichier}
          desactive={occupe}
        />

        <div className="flex flex-col gap-2">
          <Label htmlFor={idNom}>Nom</Label>
          <Input
            ref={champNom}
            id={idNom}
            value={nom}
            onChange={(evenement) => {
              setNom(evenement.target.value);
              setErreurs((actuelles) => ({ ...actuelles, nom: undefined }));
            }}
            readOnly={occupe}
            maxLength={120}
            autoComplete="off"
            aria-invalid={erreurs.nom ? true : undefined}
            aria-describedby={`${idNom}-aide ${idNom}-erreur`}
            className="h-10"
          />
          <div>
            <p id={`${idNom}-aide`} className="text-xs text-muted-foreground">
              Vos clients le voient sur la fiche des clés concernées.
            </p>
            <p
              id={`${idNom}-erreur`}
              aria-live="polite"
              className="text-sm text-destructive not-empty:mt-1"
            >
              {erreurs.nom}
            </p>
          </div>
        </div>

        {attestation && attestation.cles.length > 0 ? (
          <ClesQuiLaDemandent cles={attestation.cles} />
        ) : null}
      </div>

      {erreurEnvoi ? (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2 text-destructive"
        >
          {erreurEnvoi}
        </p>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {occupe ? libelleEnvoi : ""}
      </p>

      <DialogFooter className={cn(attestation && "sm:justify-between")}>
        {attestation ? (
          <Button
            variant="ghost"
            disabled={occupe}
            // De retour de la confirmation, le focus revient ici
            autoFocus={retourDeSuppression}
            onClick={() => setSuppression(true)}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 aria-hidden="true" />
            Supprimer…
          </Button>
        ) : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <DialogClose render={<Button variant="outline" disabled={occupe} />}>
            Annuler
          </DialogClose>
          <Button type="submit" aria-disabled={occupe || undefined}>
            {occupe ? (
              <LoaderCircle
                className="motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : null}
            {libelleEnvoi}
          </Button>
        </div>
      </DialogFooter>
    </form>
  );
}

function messagePdfRemplace(nom: string, nombreCles: number) {
  const cles =
    nombreCles === 0
      ? ""
      : nombreCles === 1
        ? " La clé qui la demande le propose déjà."
        : ` Les ${nombreCles} clés qui la demandent le proposent déjà.`;
  return `Nouveau PDF en ligne pour « ${nom} ».${cles}`;
}

function PdfEnLigne({ attestation }: { attestation: AttestationAvecCles }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">PDF en ligne</p>
      <a
        href={getUrlPubliqueAttestation(attestation.cheminFichier)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <FileText className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium">Voir le PDF actuel</span>
          <span className="block text-xs text-muted-foreground">
            Celui que vos clients téléchargent aujourd&apos;hui
          </span>
        </span>
        <ExternalLink
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span className="sr-only">(nouvel onglet)</span>
      </a>
    </div>
  );
}

function ClesQuiLaDemandent({ cles }: { cles: CleLiee[] }) {
  return (
    <details className="group rounded-lg border">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-3 py-2.5 font-medium hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        Clés qui la demandent ({cles.length})
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      {/* Liste longue : elle défile, et le clavier peut la faire défiler */}
      <ul
        aria-label="Clés qui la demandent"
        tabIndex={0}
        className="max-h-48 overflow-y-auto border-t px-3 py-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {clesTriees(cles).map((cle) => (
          <li key={cle.reference} className="flex justify-between gap-3 py-1">
            <span className="min-w-0 truncate">
              {cle.marque} {cle.modele}
            </span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {cle.reference}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

type PropsSuppression = {
  attestation: AttestationAvecCles;
  onAnnuler: () => void;
  onOccupee: (occupee: boolean) => void;
  onSupprimee: () => void;
};

// Dit ce que la suppression change pour les clients ; « Annuler » reçoit le focus
function ConfirmationSuppression({
  attestation,
  onAnnuler,
  onOccupee,
  onSupprimee,
}: PropsSuppression) {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function supprimer() {
    if (enCours) return;
    setErreur(null);
    setEnCours(true);
    onOccupee(true);
    try {
      const resultat = await supprimerAttestation(
        attestation.id,
        attestation.cheminFichier,
      );
      if (!resultat.success) {
        setErreur(
          resultat.message ??
            "La suppression n'a pas abouti. Réessayez dans un instant.",
        );
        return;
      }
      toast.success(`Attestation « ${attestation.nom} » supprimée.`);
      onSupprimee();
      router.refresh();
    } catch {
      setErreur(
        "La suppression n'a pas abouti. Vérifiez votre connexion, puis réessayez.",
      );
    } finally {
      setEnCours(false);
      onOccupee(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>
          Supprimer «&nbsp;{attestation.nom}&nbsp;»&nbsp;?
        </DialogTitle>
        <DialogDescription>
          {consequenceSuppression(attestation.cles)}
        </DialogDescription>
      </DialogHeader>
      {erreur ? (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2 text-destructive"
        >
          {erreur}
        </p>
      ) : null}
      <DialogFooter>
        <Button
          variant="outline"
          autoFocus
          disabled={enCours}
          onClick={onAnnuler}
        >
          Annuler
        </Button>
        <Button
          onClick={supprimer}
          aria-disabled={enCours || undefined}
          className="bg-destructive text-white hover:bg-destructive/90 focus-visible:border-destructive focus-visible:ring-destructive/30"
        >
          {enCours ? (
            <LoaderCircle
              className="motion-safe:animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Trash2 aria-hidden="true" />
          )}
          Supprimer l&apos;attestation
        </Button>
      </DialogFooter>
    </div>
  );
}
