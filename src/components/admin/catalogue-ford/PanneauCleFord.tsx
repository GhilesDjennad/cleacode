"use client";

import { flushSync } from "react-dom";
import {
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type Ref,
  type RefObject,
} from "react";
import {
  ExternalLink,
  KeyRound,
  LoaderCircle,
  SearchX,
  Trash2,
  X,
} from "lucide-react";
import { ImageCropperDialog } from "@/components/admin/ImageCropperDialog";
import {
  ChampPhoto,
  ChampsCleFord,
} from "@/components/admin/catalogue-ford/ChampsCleFord";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ajouterCleFord,
  modifierCleFord,
  supprimerCleFord,
} from "@/lib/admin/actionsCatalogueFord";
import { memeCible, type Cible } from "@/lib/admin/filtresCatalogueFord";
import {
  ORDRE_CHAMPS,
  adressePhoto,
  analyserSaisie,
  empreinte,
  referenceSaisie,
  saisieDepuisCle,
  saisieVierge,
  type ChampVerifie,
  type CleFordAdmin,
  type ErreursSaisie,
  type SaisieCleFord,
} from "@/lib/admin/reglesCatalogueFord";
import { verifierUtilisationCleFord } from "@/lib/ford/actions";
import { estPhotoLisible } from "@/lib/fichiers/preparerFichier";
import { cn } from "@/lib/utils";

export type PoigneePanneau = {
  // Le bouton Retour du navigateur veut fermer le panneau : true s'il reste
  // ouvert (saisie non enregistrée, enregistrement en cours)
  retenir: () => boolean;
};

type PoigneeFormulaire = PoigneePanneau & {
  // Échap, clic à côté, croix ou Annuler : ferme, ou demande d'abord
  demanderFermeture: () => void;
};

// Le recadrage s'ouvre par-dessus le panneau, et non dedans : une fenêtre
// imbriquée dans une autre n'aurait pas de fond assombri
type Recadrage = {
  source: string;
  valider: (image: Blob) => void;
  annuler?: () => void;
};

type Affichage = {
  cible: Cible;
  // La clé telle qu'elle était à l'ouverture (null : ajout, ou introuvable)
  cle: CleFordAdmin | null;
  ouverture: number;
  ouvert: boolean;
};

type Props = {
  ref?: Ref<PoigneePanneau>;
  cible: Cible;
  cles: CleFordAdmin[];
  onFermer: () => void;
  // Le panneau a quitté la page (après son animation)
  onFerme: () => void;
  onEnregistree: (reference: string, nouvelle: boolean) => void;
  onSupprimee: (reference: string) => void;
};

export function PanneauCleFord({
  ref,
  cible,
  cles,
  onFermer,
  onFerme,
  onEnregistree,
  onSupprimee,
}: Props) {
  const ouvert = cible !== null;
  // Pendant l'animation de fermeture, le panneau garde ce qu'il montrait.
  // Chaque ouverture repart d'un formulaire neuf, sur la clé de ce moment-là.
  const [affichage, setAffichage] = useState<Affichage>(() => ({
    cible,
    cle: cleDe(cible, cles),
    ouverture: 0,
    ouvert,
  }));
  if (
    ouvert !== affichage.ouvert ||
    (ouvert && !memeCible(cible, affichage.cible))
  ) {
    setAffichage({
      cible: cible ?? affichage.cible,
      cle: ouvert ? cleDe(cible, cles) : affichage.cle,
      ouverture: ouvert ? affichage.ouverture + 1 : affichage.ouverture,
      ouvert,
    });
  }

  const formulaire = useRef<PoigneeFormulaire>(null);
  // À l'ouverture : la référence d'une nouvelle clé, sinon le titre (la
  // lecture commence par le haut)
  const champReference = useRef<HTMLInputElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  useImperativeHandle(
    ref,
    () => ({ retenir: () => formulaire.current?.retenir() ?? false }),
    [],
  );

  // Retiré de la page juste après la fin de l'animation de fermeture : on
  // attend qu'il soit parti (et le focus rendu) avant de prévenir la liste
  const contenu = useRef<HTMLDivElement>(null);
  function quandFerme() {
    let images = 0;
    const attendre = () => {
      if (contenu.current && images++ < 30) requestAnimationFrame(attendre);
      else onFerme();
    };
    requestAnimationFrame(attendre);
  }

  const demandeRecadrage = useRef<Recadrage | null>(null);
  const [recadrage, setRecadrage] = useState<{
    ouvert: boolean;
    source: string | null;
  }>({
    ouvert: false,
    source: null,
  });
  // Échap ou un clic à côté ferment d'abord le recadrage, ouvert par-dessus :
  // le panneau ignore ce même geste, qui lui parvient juste après
  const recadrageActif = useRef(false);
  const recadrageFermeA = useRef(0);

  function recadrer(demande: Recadrage) {
    // Une demande restée sans image (recadrage annulé) est abandonnée
    demandeRecadrage.current?.annuler?.();
    demandeRecadrage.current = demande;
    recadrageActif.current = true;
    setRecadrage({ ouvert: true, source: demande.source });
  }

  function fermerRecadrage() {
    recadrageActif.current = false;
    recadrageFermeA.current = performance.now();
    setRecadrage((precedent) => ({ ...precedent, ouvert: false }));
  }

  function validerRecadrage(image: Blob) {
    const demande = demandeRecadrage.current;
    demandeRecadrage.current = null;
    fermerRecadrage();
    demande?.valider(image);
  }

  function gesteDuRecadrage() {
    return (
      recadrageActif.current ||
      performance.now() - recadrageFermeA.current < 150
    );
  }

  const { cible: affichee, cle } = affichage;
  const nouvelle = affichee?.mode === "ajout";

  return (
    <>
      <Sheet
        open={ouvert}
        onOpenChange={(ouvrir) => {
          if (ouvrir || gesteDuRecadrage()) return;
          if (formulaire.current) formulaire.current.demanderFermeture();
          else onFermer();
        }}
        onOpenChangeComplete={(ouvrir) => {
          if (!ouvrir) quandFerme();
        }}
      >
        <SheetContent
          ref={contenu}
          side="right"
          showCloseButton={false}
          initialFocus={nouvelle ? champReference : titre}
          className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
        >
          {affichee === null ? null : affichee.mode === "cle" && !cle ? (
            <Introuvable
              reference={affichee.reference}
              titre={titre}
              onFermer={onFermer}
            />
          ) : (
            <FormulaireCleFord
              key={affichage.ouverture}
              ref={formulaire}
              cle={cle}
              cles={cles}
              champReference={champReference}
              titre={titre}
              onRecadrer={recadrer}
              onFermer={onFermer}
              onEnregistree={onEnregistree}
              onSupprimee={onSupprimee}
            />
          )}
        </SheetContent>
      </Sheet>

      <ImageCropperDialog
        open={recadrage.ouvert}
        // Le recadreur peut se fermer avant de livrer l'image validée : la
        // demande reste en attente jusqu'à la suivante
        onOpenChange={(ouvrir) => {
          if (!ouvrir) fermerRecadrage();
        }}
        imageSrc={recadrage.source}
        onValider={validerRecadrage}
      />
    </>
  );
}

function cleDe(cible: Cible, cles: CleFordAdmin[]) {
  if (cible?.mode !== "cle") return null;
  return cles.find((cle) => cle.reference === cible.reference) ?? null;
}

// --- Le formulaire ---

type Etape = { nom: "saisie" } | { nom: "abandon" } | { nom: "suppression" };

type Envoi = "enregistrement" | "suppression";

// Le nombre de fois où la clé a été commandée, lu à l'ouverture
type Utilisation = number | "lecture" | "inconnu";

type PropsFormulaire = {
  ref: Ref<PoigneeFormulaire>;
  // null : nouvelle clé
  cle: CleFordAdmin | null;
  cles: CleFordAdmin[];
  champReference: RefObject<HTMLInputElement | null>;
  titre: RefObject<HTMLHeadingElement | null>;
  onRecadrer: (demande: Recadrage) => void;
  onFermer: () => void;
  onEnregistree: (reference: string, nouvelle: boolean) => void;
  onSupprimee: (reference: string) => void;
};

function FormulaireCleFord({
  ref,
  cle,
  cles,
  champReference,
  titre,
  onRecadrer,
  onFermer,
  onEnregistree,
  onSupprimee,
}: PropsFormulaire) {
  const nouvelle = cle === null;
  const [initiale] = useState(() =>
    cle ? saisieDepuisCle(cle) : saisieVierge(),
  );
  const [saisie, setSaisie] = useState(initiale);
  const [erreurs, setErreurs] = useState<ErreursSaisie>({});
  // Après un premier essai, les erreurs se mettent à jour à chaque frappe
  const [essaye, setEssaye] = useState(false);
  const [etape, setEtape] = useState<Etape>({ nom: "saisie" });
  const [envoi, setEnvoi] = useState<Envoi | null>(null);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [utilisation, setUtilisation] = useState<Utilisation>(
    cle ? "lecture" : 0,
  );

  // La nouvelle photo : le fichier choisi (pour recadrer à nouveau depuis
  // l'original) et l'image recadrée, envoyée à l'enregistrement
  const [original, setOriginal] = useState<string | null>(null);
  const [recadree, setRecadree] = useState<{
    image: Blob;
    apercu: string;
  } | null>(null);
  // La photo enregistrée sera retirée, sans être remplacée
  const [retiree, setRetiree] = useState(false);
  const [erreurPhoto, setErreurPhoto] = useState<string | null>(null);
  useEffect(
    () => (original ? () => URL.revokeObjectURL(original) : undefined),
    [original],
  );
  useEffect(
    () => (recadree ? () => URL.revokeObjectURL(recadree.apercu) : undefined),
    [recadree],
  );

  // Les références des autres clés, pour signaler un doublon avant l'envoi
  const referencesPrises = useMemo(
    () =>
      new Set(
        cles
          .filter((autre) => autre.id !== cle?.id)
          .map((autre) => autre.reference.toUpperCase()),
      ),
    [cles, cle],
  );
  const contexte = { referenceActuelle: cle?.reference, referencesPrises };

  // Enregistrée ou supprimée : plus rien à retenir
  const terminee = useRef(false);
  const retourFocus = useRef<HTMLElement | null>(null);
  const boutonEnregistrer = useRef<HTMLButtonElement>(null);
  const boutonSupprimer = useRef<HTMLButtonElement>(null);
  const prefixe = useId();
  const idDe = (champ: ChampVerifie) => `${prefixe}-${champ}`;

  const modifiee =
    recadree !== null || retiree || empreinte(saisie) !== empreinte(initiale);

  // Combien de fois la clé a été commandée : affiché en tête, et repris par
  // la question avant de la supprimer
  useEffect(() => {
    if (!cle) return;
    let abandonne = false;
    verifierUtilisationCleFord(cle.id).then(
      (nombre) => {
        if (!abandonne) setUtilisation(nombre);
      },
      () => {
        if (!abandonne) setUtilisation("inconnu");
      },
    );
    return () => {
      abandonne = true;
    };
  }, [cle]);

  // Fermer l'onglet ou recharger la page avec une saisie en cours : le
  // navigateur demande confirmation
  useEffect(() => {
    if (!modifiee) return;
    const prevenir = (evenement: BeforeUnloadEvent) =>
      evenement.preventDefault();
    window.addEventListener("beforeunload", prevenir);
    return () => window.removeEventListener("beforeunload", prevenir);
  }, [modifiee]);

  function memoriserFocus() {
    const actif = document.activeElement;
    retourFocus.current = actif instanceof HTMLElement ? actif : null;
  }

  function demanderFermeture() {
    if (envoi) return;
    if (terminee.current || !modifiee) {
      onFermer();
      return;
    }
    if (etape.nom !== "abandon") {
      memoriserFocus();
      setEtape({ nom: "abandon" });
    }
  }

  useImperativeHandle(ref, () => ({
    demanderFermeture,
    retenir() {
      if (terminee.current) return false;
      if (envoi) return true;
      if (!modifiee) return false;
      demanderFermeture();
      return true;
    },
  }));

  // Retour au formulaire : le focus revient là où il était avant la question
  function reprendre(repli: RefObject<HTMLButtonElement | null>) {
    flushSync(() => setEtape({ nom: "saisie" }));
    const cibleFocus = retourFocus.current?.isConnected
      ? retourFocus.current
      : repli.current;
    cibleFocus?.focus();
  }

  function modifier(changement: Partial<SaisieCleFord>) {
    const suivante = { ...saisie, ...changement };
    if (changement.reference !== undefined)
      suivante.reference = referenceSaisie(changement.reference);
    setSaisie(suivante);
    if (essaye) {
      const analyse = analyserSaisie(suivante, contexte);
      setErreurs(analyse.ok ? {} : analyse.erreurs);
    } else if (Object.keys(changement).some((champ) => champ in erreurs)) {
      // Avant tout essai, seule l'erreur du champ corrigé disparaît
      setErreurs((precedentes) =>
        Object.fromEntries(
          Object.entries(precedentes).filter(
            ([champ]) => !(champ in changement),
          ),
        ),
      );
    }
    if (etape.nom === "abandon") setEtape({ nom: "saisie" });
  }

  // Une référence déjà prise est signalée dès que l'on quitte le champ
  function verifierReference() {
    if (saisie.reference === cle?.reference) return;
    const reference = referenceSaisie(saisie.reference);
    if (reference && referencesPrises.has(reference)) {
      setErreurs((precedentes) => ({
        ...precedentes,
        reference: "Une autre clé porte déjà cette référence.",
      }));
    }
  }

  function focaliserErreur(liste: ErreursSaisie) {
    const champ = ORDRE_CHAMPS.find((nom) => liste[nom]);
    if (!champ) return;
    requestAnimationFrame(() => document.getElementById(idDe(champ))?.focus());
  }

  // --- Photo ---

  const urlEnregistree = adressePhoto(cle?.image ?? null);

  async function choisirPhoto(fichier: File) {
    setErreurPhoto(null);
    if (!(await estPhotoLisible(fichier))) {
      setErreurPhoto("Choisissez une photo au format JPEG ou PNG.");
      return;
    }
    const source = URL.createObjectURL(fichier);
    onRecadrer({
      source,
      valider: (image) => {
        setOriginal(source);
        setRecadree({ image, apercu: URL.createObjectURL(image) });
        setRetiree(false);
      },
      annuler: () => URL.revokeObjectURL(source),
    });
  }

  function recadrerPhoto() {
    const source = original ?? urlEnregistree;
    if (!source) return;
    setErreurPhoto(null);
    onRecadrer({
      source,
      valider: (image) =>
        setRecadree({ image, apercu: URL.createObjectURL(image) }),
    });
  }

  function retirerPhoto() {
    setErreurPhoto(null);
    setRetiree(true);
  }

  // Retour à la photo enregistrée
  function annulerPhoto() {
    setOriginal(null);
    setRecadree(null);
    setRetiree(false);
  }

  // --- Enregistrement ---

  async function enregistrer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (envoi) return;
    // Rien n'a changé : il n'y a rien à vérifier ni à enregistrer
    if (!modifiee && !nouvelle) {
      onFermer();
      return;
    }
    setEssaye(true);
    setErreurEnvoi(null);
    const analyse = analyserSaisie(saisie, contexte);
    if (!analyse.ok) {
      setErreurs(analyse.erreurs);
      focaliserErreur(analyse.erreurs);
      return;
    }
    setErreurs({});

    setEnvoi("enregistrement");
    try {
      const photo = recadree?.image ?? null;
      const resultat = cle
        ? await modifierCleFord(cle.id, saisie, photo, retiree)
        : await ajouterCleFord(saisie, photo);
      if (!resultat.ok) {
        setErreurEnvoi(resultat.erreur);
        if (resultat.erreurs) {
          setErreurs(resultat.erreurs);
          focaliserErreur(resultat.erreurs);
        }
        return;
      }
      terminee.current = true;
      onEnregistree(resultat.reference, nouvelle);
    } catch {
      setErreurEnvoi(
        "L'enregistrement n'a pas abouti. Vérifiez votre connexion, puis réessayez.",
      );
    } finally {
      setEnvoi(null);
    }
  }

  // --- Suppression ---

  function demanderSuppression() {
    if (!cle || envoi) return;
    setErreurEnvoi(null);
    retourFocus.current = boutonSupprimer.current;
    setEtape({ nom: "suppression" });
  }

  async function supprimer() {
    if (!cle || envoi) return;
    setErreurEnvoi(null);
    setEnvoi("suppression");
    try {
      const resultat = await supprimerCleFord(cle.id);
      if (!resultat.ok) {
        setErreurEnvoi(resultat.erreur);
        return;
      }
      terminee.current = true;
      onSupprimee(cle.reference);
    } catch {
      setErreurEnvoi(
        "La suppression n'a pas abouti. Vérifiez votre connexion, puis réessayez.",
      );
    } finally {
      setEnvoi(null);
    }
  }

  const nombreErreurs = Object.keys(erreurs).length;

  return (
    <form
      noValidate
      onSubmit={enregistrer}
      className="flex min-h-0 flex-1 flex-col"
    >
      <SheetHeader className="flex-row items-start gap-3 border-b px-5 py-4 sm:px-6">
        {cle ? <Vignette url={urlEnregistree} /> : null}
        <div className="min-w-0 flex-1 self-center">
          <SheetTitle
            ref={titre}
            tabIndex={-1}
            className="text-lg font-semibold text-balance outline-none"
          >
            {cle ? cle.reference : "Nouvelle clé FORD"}
          </SheetTitle>
          <SheetDescription>
            {cle
              ? (cle.titre ?? "Sans titre")
              : "Vos clients pro pourront la commander dès son enregistrement."}
          </SheetDescription>
          {cle ? (
            <LigneUtilisation
              reference={cle.reference}
              utilisation={utilisation}
            />
          ) : null}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={demanderFermeture}
          className="-mt-1 -mr-2 shrink-0"
        >
          <X aria-hidden="true" />
          <span className="sr-only">Fermer</span>
        </Button>
      </SheetHeader>

      <div className="@container/panneau min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-6 px-5 py-6 sm:px-6">
          <ChampsCleFord
            saisie={saisie}
            modifier={modifier}
            erreurs={erreurs}
            idDe={idDe}
            champReference={champReference}
            onReferenceQuittee={verifierReference}
          />
          <ChampPhoto
            urlEnregistree={urlEnregistree}
            apercu={recadree?.apercu ?? null}
            retiree={retiree}
            erreur={erreurPhoto}
            onChoisir={choisirPhoto}
            onRecadrer={recadrerPhoto}
            onRetirer={retirerPhoto}
            onAnnuler={annulerPhoto}
          />
        </div>
      </div>

      <SheetFooter className="gap-3 border-t bg-card px-5 py-4 sm:px-6">
        {erreurEnvoi ? (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-pretty text-destructive"
          >
            {erreurEnvoi}
          </p>
        ) : null}

        {etape.nom === "abandon" ? (
          <Confirmation
            question={
              nouvelle
                ? "Abandonner cette nouvelle clé\u00a0?"
                : "Abandonner vos modifications\u00a0?"
            }
            detail={
              nouvelle
                ? "Ce que vous avez saisi ne sera pas ajouté au catalogue."
                : "La clé restera telle qu'elle était avant l'ouverture du panneau."
            }
            garder="Continuer la saisie"
            onGarder={() => reprendre(boutonEnregistrer)}
            confirmer="Abandonner"
            onConfirmer={() => {
              terminee.current = true;
              onFermer();
            }}
          />
        ) : etape.nom === "suppression" && cle ? (
          <Confirmation
            question={`Supprimer la clé ${cle.reference}\u00a0?`}
            detail={consequenceSuppression(utilisation)}
            garder="Garder la clé"
            onGarder={() => reprendre(boutonSupprimer)}
            confirmer="Supprimer la clé"
            onConfirmer={supprimer}
            enCours={envoi === "suppression"}
            destructive
          />
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {cle ? (
              <Button
                ref={boutonSupprimer}
                type="button"
                variant="ghost"
                onClick={demanderSuppression}
                aria-disabled={envoi !== null || undefined}
                className="-ml-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 aria-hidden="true" />
                Supprimer
              </Button>
            ) : null}
            <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
              {essaye && nombreErreurs > 0 ? (
                <p className="text-sm text-destructive">
                  {nombreErreurs === 1
                    ? "Un champ à corriger"
                    : `${nombreErreurs} champs à corriger`}
                </p>
              ) : null}
              <Button
                type="button"
                variant="outline"
                onClick={demanderFermeture}
                aria-disabled={envoi !== null || undefined}
              >
                Annuler
              </Button>
              <Button
                ref={boutonEnregistrer}
                type="submit"
                aria-disabled={envoi !== null || undefined}
              >
                {envoi === "enregistrement" ? (
                  <LoaderCircle
                    className="motion-safe:animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                {envoi === "enregistrement"
                  ? "Enregistrement…"
                  : nouvelle
                    ? "Ajouter la clé"
                    : "Enregistrer"}
              </Button>
            </div>
          </div>
        )}
      </SheetFooter>
    </form>
  );
}

// Combien de fois la clé a été commandée, et le chemin vers ces commandes
function LigneUtilisation({
  reference,
  utilisation,
}: {
  reference: string;
  utilisation: Utilisation;
}) {
  if (utilisation === "lecture") {
    return (
      <p className="mt-1 text-sm text-muted-foreground">
        <span aria-hidden="true">…</span>
        <span className="sr-only">Lecture des commandes</span>
      </p>
    );
  }
  if (utilisation === "inconnu" || utilisation === 0) {
    return (
      <p className="mt-1 text-sm text-muted-foreground">
        {utilisation === 0
          ? "Jamais commandée"
          : "Le nombre de commandes n'a pas pu être lu."}
      </p>
    );
  }
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
      <span>Commandée {utilisation.toLocaleString("fr-FR")}&nbsp;fois</span>{" "}
      <a
        href={`/admin/commandes-ford?q=${encodeURIComponent(reference)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-medium underline underline-offset-4 hover:text-primary"
      >
        Voir les commandes
        <ExternalLink className="size-3.5" aria-hidden="true" />
        <span className="sr-only"> (nouvel onglet)</span>
      </a>
    </p>
  );
}

type PropsConfirmation = {
  question: string;
  detail: string;
  garder: string;
  onGarder: () => void;
  confirmer: string;
  onConfirmer: () => void;
  enCours?: boolean;
  destructive?: boolean;
};

// Une question posée au pied du panneau : le formulaire reste visible au-dessus
function Confirmation({
  question,
  detail,
  garder,
  onGarder,
  confirmer,
  onConfirmer,
  enCours = false,
  destructive = false,
}: PropsConfirmation) {
  const id = useId();
  return (
    <div
      role="group"
      aria-labelledby={`${id}-question`}
      className="flex flex-col gap-3"
    >
      <div>
        <p id={`${id}-question`} className="font-semibold">
          {question}
        </p>
        {/* Le nombre de commandes peut arriver après coup : il est annoncé */}
        <p
          id={`${id}-detail`}
          aria-live="polite"
          className="mt-0.5 text-sm text-pretty text-muted-foreground"
        >
          {detail}
        </p>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          autoFocus
          aria-describedby={`${id}-detail`}
          onClick={onGarder}
          aria-disabled={enCours || undefined}
        >
          {garder}
        </Button>
        <Button
          type="button"
          onClick={enCours ? undefined : onConfirmer}
          aria-disabled={enCours || undefined}
          className={cn(
            destructive &&
              "bg-destructive text-white hover:bg-destructive/90 focus-visible:border-destructive focus-visible:ring-destructive/30",
          )}
        >
          {enCours ? (
            <LoaderCircle
              className="motion-safe:animate-spin"
              aria-hidden="true"
            />
          ) : null}
          {enCours ? "Suppression…" : confirmer}
        </Button>
      </div>
    </div>
  );
}

function consequenceSuppression(utilisation: Utilisation) {
  const suite =
    "Elle disparaîtra du catalogue des clients pro\u00a0; ils ne pourront plus la commander.";
  if (utilisation === "lecture") return `Vérification des commandes… ${suite}`;
  if (utilisation === "inconnu")
    return `Le nombre de commandes qui la contiennent n'a pas pu être vérifié. ${suite}`;
  if (utilisation === 0) return `Elle n'a jamais été commandée. ${suite}`;
  return `Elle a été commandée ${utilisation.toLocaleString("fr-FR")}\u00a0fois\u00a0; ces commandes gardent leurs informations. ${suite}`;
}

function Vignette({ url }: { url: string | null }) {
  return (
    <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- les photos viennent du bucket ou d'anciens chemins : next/image demanderait de déclarer chaque adresse
        <img src={url} alt="" className="size-full object-contain p-0.5" />
      ) : (
        <KeyRound
          className="size-5 text-muted-foreground/60"
          aria-hidden="true"
        />
      )}
    </span>
  );
}

type PropsIntrouvable = {
  reference: string;
  titre: RefObject<HTMLHeadingElement | null>;
  onFermer: () => void;
};

function Introuvable({ reference, titre, onFermer }: PropsIntrouvable) {
  return (
    <>
      <SheetHeader className="flex-row items-start gap-3 border-b px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <SheetTitle
            ref={titre}
            tabIndex={-1}
            className="text-lg font-semibold outline-none"
          >
            Clé introuvable
          </SheetTitle>
          <SheetDescription>
            Référence{" "}
            <span className="font-medium text-foreground">{reference}</span>
          </SheetDescription>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onFermer}
          className="-mt-1 -mr-2 shrink-0"
        >
          <X aria-hidden="true" />
          <span className="sr-only">Fermer</span>
        </Button>
      </SheetHeader>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <SearchX
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
        </span>
        <p className="max-w-sm text-sm text-pretty text-muted-foreground">
          Aucune clé du catalogue FORD ne porte cette référence. Elle a
          peut-être été supprimée ou renommée, ou l&apos;adresse est incomplète.
        </p>
        <Button type="button" variant="outline" onClick={onFermer}>
          Revenir à la liste
        </Button>
      </div>
    </>
  );
}
