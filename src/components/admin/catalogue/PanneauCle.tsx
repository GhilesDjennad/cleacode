"use client";

import Image from "next/image";
import { flushSync } from "react-dom";
import {
  useEffect,
  useId,
  useImperativeHandle,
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
  SectionClient,
  SectionCle,
  SectionFiche,
  SectionPrix,
  type Suggestions,
} from "@/components/admin/catalogue/ChampsCle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ajouterCle,
  modifierCle,
  supprimerCle,
} from "@/lib/admin/actionsCatalogue";
import { memeCible, pluriel, type Cible } from "@/lib/admin/filtresCatalogue";
import {
  ORDRE_CHAMPS,
  adresseFiche,
  alertesSaisie,
  analyserSaisie,
  empreinte,
  referenceSaisie,
  saisieDepuisCle,
  saisieVierge,
  type AttestationProposee,
  type ChampVerifie,
  type CleAdmin,
  type ErreursSaisie,
  type SaisieCle,
} from "@/lib/admin/reglesCatalogue";
import {
  uploaderPhotoCleBrevetee,
  verifierUtilisationCleBrevetee,
} from "@/lib/catalogue/actions";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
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
  cle: CleAdmin | null;
  ouverture: number;
  ouvert: boolean;
};

type Props = {
  ref?: Ref<PoigneePanneau>;
  cible: Cible;
  cles: CleAdmin[];
  attestations: AttestationProposee[] | null;
  suggestions: Suggestions;
  referencesPrises: ReadonlySet<string>;
  onFermer: () => void;
  // Le panneau a quitté la page (après son animation)
  onFerme: () => void;
  onEnregistree: (reference: string, nouvelle: boolean) => void;
  onSupprimee: (reference: string) => void;
};

export function PanneauCle({
  ref,
  cible,
  cles,
  attestations,
  suggestions,
  referencesPrises,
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
  // À l'ouverture : la référence d'une nouvelle clé, sinon le titre (le
  // formulaire est long ; la lecture commence par le haut)
  const premierChamp = useRef<HTMLInputElement>(null);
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
          initialFocus={nouvelle ? premierChamp : titre}
          className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl data-[side=right]:lg:max-w-3xl"
        >
          {affichee === null ? null : affichee.mode === "cle" && !cle ? (
            <Introuvable
              reference={affichee.reference}
              titre={titre}
              onFermer={onFermer}
            />
          ) : (
            <FormulaireCle
              key={affichage.ouverture}
              ref={formulaire}
              cle={cle}
              attestations={attestations}
              suggestions={suggestions}
              referencesPrises={referencesPrises}
              premierChamp={premierChamp}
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

function cleDe(cible: Cible, cles: CleAdmin[]) {
  if (cible?.mode !== "cle") return null;
  return cles.find((cle) => cle.reference === cible.reference) ?? null;
}

// --- Le formulaire ---

type Etape =
  | { nom: "saisie" }
  | { nom: "abandon" }
  // Nombre de commandes qui contiennent la clé, lu à la demande
  | { nom: "suppression"; commandes: number | "lecture" | "inconnu" };

type Envoi = "photo" | "enregistrement" | "suppression";

type PropsFormulaire = {
  ref: Ref<PoigneeFormulaire>;
  // null : nouvelle clé
  cle: CleAdmin | null;
  attestations: AttestationProposee[] | null;
  suggestions: Suggestions;
  referencesPrises: ReadonlySet<string>;
  premierChamp: RefObject<HTMLInputElement | null>;
  titre: RefObject<HTMLHeadingElement | null>;
  onRecadrer: (demande: Recadrage) => void;
  onFermer: () => void;
  onEnregistree: (reference: string, nouvelle: boolean) => void;
  onSupprimee: (reference: string) => void;
};

function FormulaireCle({
  ref,
  cle,
  attestations,
  suggestions,
  referencesPrises,
  premierChamp,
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

  // Enregistrée ou supprimée : plus rien à retenir
  const terminee = useRef(false);
  const retourFocus = useRef<HTMLElement | null>(null);
  const boutonEnregistrer = useRef<HTMLButtonElement>(null);
  const boutonSupprimer = useRef<HTMLButtonElement>(null);
  const prefixe = useId();
  const idDe = (champ: ChampVerifie | "type") => `${prefixe}-${champ}`;

  const modifiee =
    recadree !== null || retiree || empreinte(saisie) !== empreinte(initiale);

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

  function modifier(changement: Partial<SaisieCle>) {
    const suivante = { ...saisie, ...changement };
    if (changement.reference !== undefined)
      suivante.reference = referenceSaisie(changement.reference);
    setSaisie(suivante);
    if (essaye) {
      const analyse = analyserSaisie(suivante, { nouvelle, referencesPrises });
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
    const reference = referenceSaisie(saisie.reference);
    if (reference && referencesPrises.has(reference)) {
      setErreurs((precedentes) => ({
        ...precedentes,
        reference: "Une clé porte déjà cette référence.",
      }));
    }
  }

  function focaliserErreur(liste: ErreursSaisie) {
    const champ = ORDRE_CHAMPS.find((nom) => liste[nom]);
    if (!champ) return;
    requestAnimationFrame(() => document.getElementById(idDe(champ))?.focus());
  }

  // --- Photo ---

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

  const urlEnregistree = saisie.image
    ? (getUrlPhotoCleBrevetee(saisie.image) ?? null)
    : null;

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
    const analyse = analyserSaisie(saisie, { nouvelle, referencesPrises });
    if (!analyse.ok) {
      setErreurs(analyse.erreurs);
      focaliserErreur(analyse.erreurs);
      return;
    }
    setErreurs({});

    let image = retiree ? null : saisie.image;
    if (recadree) {
      setEnvoi("photo");
      const envoye = await envoyerPhoto(recadree.image, analyse.reference);
      if (!envoye.ok) {
        setErreurEnvoi(envoye.erreur);
        setEnvoi(null);
        return;
      }
      // Envoyée : un nouvel essai ne l'enverra pas une seconde fois
      image = envoye.chemin;
      setSaisie((precedente) => ({ ...precedente, image: envoye.chemin }));
      annulerPhoto();
    }

    setEnvoi("enregistrement");
    try {
      const donnees = { ...saisie, image };
      const resultat = cle
        ? await modifierCle(cle.reference, donnees)
        : await ajouterCle(donnees);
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

  async function demanderSuppression() {
    if (!cle || envoi) return;
    setErreurEnvoi(null);
    retourFocus.current = boutonSupprimer.current;
    setEtape({ nom: "suppression", commandes: "lecture" });
    let commandes: number | "inconnu";
    try {
      commandes = await verifierUtilisationCleBrevetee(cle.reference);
    } catch {
      commandes = "inconnu";
    }
    setEtape((actuelle) =>
      actuelle.nom === "suppression"
        ? { nom: "suppression", commandes }
        : actuelle,
    );
  }

  async function supprimer() {
    if (!cle || envoi) return;
    setErreurEnvoi(null);
    setEnvoi("suppression");
    try {
      const resultat = await supprimerCle(cle.reference);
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

  const alertes = alertesSaisie(saisie);
  const nombreErreurs = Object.keys(erreurs).length;
  const proprietesSection = { saisie, modifier, erreurs, idDe };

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
            {cle ? `${cle.marquePrincipale} ${cle.modele}` : "Nouvelle clé"}
          </SheetTitle>
          <SheetDescription>
            {cle ? (
              <>
                Référence{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {cle.reference}
                </span>
              </>
            ) : (
              "Elle sera proposée sur le site dès son enregistrement."
            )}
          </SheetDescription>
        </div>
        <div className="-mt-1 -mr-2 flex shrink-0 items-center gap-1">
          {cle ? (
            <a
              href={adresseFiche(cle.reference)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "hidden sm:inline-flex",
              )}
            >
              Voir la fiche
              <ExternalLink aria-hidden="true" />
              <span className="sr-only"> sur le site (nouvel onglet)</span>
            </a>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={demanderFermeture}
          >
            <X aria-hidden="true" />
            <span className="sr-only">Fermer</span>
          </Button>
        </div>
      </SheetHeader>

      <div className="@container/panneau min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-8 px-5 py-6 sm:px-6 [&>section+section]:border-t [&>section+section]:pt-8">
          <SectionCle
            {...proprietesSection}
            nouvelle={nouvelle}
            suggestions={suggestions}
            champReference={premierChamp}
            onReferenceQuittee={verifierReference}
          />
          <SectionPrix
            {...proprietesSection}
            alertes={alertes}
            suggestions={suggestions}
          />
          <SectionClient
            {...proprietesSection}
            attestations={attestations}
            ancienneOption={initiale.ancienNumeroCarte}
          />
          <SectionFiche
            {...proprietesSection}
            photo={{
              urlEnregistree,
              apercu: recadree?.apercu ?? null,
              retiree,
              erreur: erreurPhoto,
              onChoisir: choisirPhoto,
              onRecadrer: recadrerPhoto,
              onRetirer: retirerPhoto,
              onAnnuler: annulerPhoto,
            }}
          />
          {cle ? (
            <a
              href={adresseFiche(cle.reference)}
              target="_blank"
              rel="noopener noreferrer"
              className="-mt-4 inline-flex items-center gap-1.5 self-start text-sm font-medium underline underline-offset-4 hover:text-primary sm:hidden"
            >
              Voir la fiche sur le site
              <ExternalLink className="size-4" aria-hidden="true" />
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          ) : null}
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
            detail={consequenceSuppression(etape.commandes)}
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
                {envoi === "photo" || envoi === "enregistrement" ? (
                  <LoaderCircle
                    className="motion-safe:animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                {envoi === "photo"
                  ? "Envoi de la photo…"
                  : envoi === "enregistrement"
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
        {/* Le nombre de commandes arrive après coup : il est annoncé */}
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

function consequenceSuppression(commandes: number | "lecture" | "inconnu") {
  const suite =
    "La clé disparaîtra du site\u00a0; elle ne pourra plus être commandée.";
  if (commandes === "lecture") return `Vérification des commandes… ${suite}`;
  if (commandes === "inconnu")
    return `Le nombre de commandes qui la contiennent n'a pas pu être vérifié. ${suite}`;
  if (commandes === 0) return `Aucune commande ne la contient. ${suite}`;
  const garde =
    commandes === 1
      ? "qui garde ses informations"
      : "qui gardent leurs informations";
  return `Elle figure dans ${pluriel(commandes, "commande")}, ${garde}. ${suite}`;
}

type ResultatPhoto =
  | { ok: true; chemin: string }
  | { ok: false; erreur: string };

async function envoyerPhoto(
  image: Blob,
  reference: string,
): Promise<ResultatPhoto> {
  try {
    const resultat = await uploaderPhotoCleBrevetee(image, reference);
    if (resultat.success && resultat.chemin)
      return { ok: true, chemin: resultat.chemin };
    const message = "message" in resultat ? resultat.message : undefined;
    return {
      ok: false,
      erreur:
        message ||
        "La photo n'a pas pu être envoyée. Réessayez dans un instant.",
    };
  } catch {
    return {
      ok: false,
      erreur:
        "La photo n'a pas pu être envoyée. Vérifiez votre connexion, puis réessayez.",
    };
  }
}

function Vignette({ url }: { url: string | null }) {
  return (
    <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white">
      {url ? (
        <Image
          src={url}
          alt=""
          fill
          sizes="48px"
          className="object-contain p-0.5"
        />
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
          Aucune clé du catalogue ne porte cette référence. Elle a peut-être été
          supprimée, ou l&apos;adresse est incomplète.
        </p>
        <Button type="button" variant="outline" onClick={onFermer}>
          Revenir à la liste
        </Button>
      </div>
    </>
  );
}
