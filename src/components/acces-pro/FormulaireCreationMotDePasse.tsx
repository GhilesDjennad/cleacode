"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, CircleCheck, KeyRound, Link2Off } from "lucide-react";
import { ChampMotDePasse } from "@/components/acces-pro/ChampMotDePasse";
import {
  AideBoutique,
  BoutonEnvoi,
  EncadreErreur,
  IconeEtat,
  MessageChamp,
  classesChamp,
  classesIntro,
  classesTitre,
  decrirePar,
  sousEnTete,
} from "@/components/acces-pro/BlocsAccesPro";
import { LienBouton } from "@/components/commun/LienBouton";
import {
  creerMotDePasse,
  type MotifMotDePasse,
} from "@/lib/clients/creationMotDePasse";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const LONGUEUR_MINIMALE = 8;
const LONGUEUR_MAXIMALE = 72;
const HREF_CONNEXION = "/acces-pro/login";
const HREF_MOT_DE_PASSE_OUBLIE = "/acces-pro/mot-de-passe-oublie";
const HREF_CATALOGUE = "/cles-brevetees/catalogue";
const HREF_CATALOGUE_FORD = "/catalogue-ford";
const CLASSES_LIEN_BOUTON =
  "h-11 w-full px-5 text-base motion-safe:active:scale-[0.98]";

const MSG_ECHEC =
  "L'enregistrement a échoué. Réessayez dans un instant ; si le problème continue, appelez la boutique.";

const TEXTES: Record<
  MotifMotDePasse,
  { titre: string; intro: string; bouton: string; aide: string; cree: string }
> = {
  invitation: {
    titre: "Créez votre mot de passe",
    intro:
      "Dernière étape avant d'accéder à votre espace pro. Ensuite, vous vous connecterez avec votre numéro client et ce mot de passe.",
    bouton: "Créer mon mot de passe",
    aide: "Un souci avec votre invitation ? Appelez la boutique au",
    cree: "Votre mot de passe est créé",
  },
  oubli: {
    titre: "Choisissez un nouveau mot de passe",
    intro: "Il remplacera l'ancien. Votre numéro client ne change pas.",
    bouton: "Enregistrer le mot de passe",
    aide: "Un souci avec votre mot de passe ? Appelez la boutique au",
    cree: "Votre mot de passe est modifié",
  },
};

type Champ = "mot-de-passe" | "confirmation";
type ErreursChamps = Partial<Record<Champ, string>>;

// Dans l'ordre de la page : le focus va au premier champ à corriger
const CHAMPS: Champ[] = ["mot-de-passe", "confirmation"];

// saisie → enregistrement → mot de passe créé. « lien-invalide » : adresse
// incomplète, vue dès l'arrivée, ou lien expiré ou déjà utilisé, vu à l'envoi.
type Etape = "saisie" | "enregistrement" | "cree" | "lien-invalide";

function verifier(motDePasse: string, confirmation: string): ErreursChamps {
  if (motDePasse === "")
    return { "mot-de-passe": "Choisissez un mot de passe." };
  if (motDePasse.length < LONGUEUR_MINIMALE) {
    return {
      "mot-de-passe": `Le mot de passe doit contenir au moins ${LONGUEUR_MINIMALE} caractères.`,
    };
  }
  if (motDePasse.length > LONGUEUR_MAXIMALE) {
    return {
      "mot-de-passe": `Le mot de passe ne peut pas dépasser ${LONGUEUR_MAXIMALE} caractères.`,
    };
  }
  if (confirmation === "") {
    return { confirmation: "Saisissez une seconde fois le mot de passe." };
  }
  if (confirmation !== motDePasse) {
    return { confirmation: "Les deux mots de passe ne correspondent pas." };
  }
  return {};
}

type FormulaireCreationMotDePasseProps = {
  // Page ouverte depuis l'invitation, ou depuis « mot de passe oublié »
  motif?: MotifMotDePasse;
  // Jeton du lien, vide si l'adresse est incomplète
  jeton: string;
  // Numéro client écrit dans le lien : sert d'identifiant au gestionnaire de
  // mots de passe. Celui de la fiche le remplace une fois le compte activé.
  numeroInvite: string;
};

export function FormulaireCreationMotDePasse({
  motif = "invitation",
  jeton,
  numeroInvite,
}: FormulaireCreationMotDePasseProps) {
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreursChamps, setErreursChamps] = useState<ErreursChamps>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [etape, setEtape] = useState<Etape>(jeton ? "saisie" : "lien-invalide");
  // Identifiant de connexion du client
  const [numeroClient, setNumeroClient] = useState(numeroInvite);
  const [accesFord, setAccesFord] = useState(false);

  const titreRef = useRef<HTMLHeadingElement>(null);
  const alerteRef = useRef<HTMLDivElement>(null);
  // Où mettre le focus après le prochain rendu : le champ à corriger,
  // l'encadré d'erreur, ou le titre quand la carte change de contenu
  const cibleFocus = useRef<Champ | "alerte" | "titre" | null>(null);

  // Compte ouvert par le lien, quand le mot de passe a été refusé ensuite : le
  // lien ne resservira pas, l'essai suivant continue avec ce compte.
  const compteOuvert = useRef<string | null>(null);

  useEffect(() => {
    const cible = cibleFocus.current;
    if (!cible) return;
    cibleFocus.current = null;
    if (cible === "titre") titreRef.current?.focus();
    else if (cible === "alerte") alerteRef.current?.focus();
    else document.getElementById(cible)?.focus();
  }, [erreursChamps, erreur, etape]);

  function effacerErreur(champ: Champ) {
    setErreursChamps((actuelles) =>
      actuelles[champ] ? { ...actuelles, [champ]: undefined } : actuelles,
    );
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (etape !== "saisie") return;

    const manquants = verifier(motDePasse, confirmation);
    const premierManquant = CHAMPS.find((champ) => manquants[champ]);
    setErreur(null);
    setErreursChamps(manquants);
    if (premierManquant) {
      cibleFocus.current = premierManquant;
      return;
    }

    setEtape("enregistrement");
    try {
      const resultat = await creerMotDePasse(
        jeton,
        motDePasse,
        compteOuvert.current,
        motif,
      );
      if (resultat.etat === "cree") {
        if (resultat.numeroClient) setNumeroClient(resultat.numeroClient);
        setAccesFord(resultat.accesFord);
        cibleFocus.current = "titre";
        setEtape("cree");
        // La session a été ouverte par le serveur : le menu « Accès pro » de
        // l'en-tête ne l'apprend que par le client Supabase du navigateur.
        void createClient().auth.refreshSession();
        return;
      }
      if (resultat.etat === "lien-invalide") {
        cibleFocus.current = "titre";
        setEtape("lien-invalide");
        return;
      }
      compteOuvert.current = resultat.compte;
      if (resultat.etat === "refuse") {
        cibleFocus.current = "mot-de-passe";
        setErreursChamps({ "mot-de-passe": resultat.message });
      } else {
        cibleFocus.current = "alerte";
        setErreur(MSG_ECHEC);
      }
    } catch {
      cibleFocus.current = "alerte";
      setErreur(MSG_ECHEC);
    }
    setEtape("saisie");
  }

  if (etape === "lien-invalide") {
    return (
      <>
        <IconeEtat neutre>
          <Link2Off />
        </IconeEtat>
        <h1 ref={titreRef} tabIndex={-1} className={classesTitre}>
          Ce lien n&apos;est plus valide
        </h1>
        <p className={classesIntro}>Il a expiré, ou il a déjà servi.</p>
        <p className="mt-3 text-pretty text-muted-foreground">
          Vous avez déjà choisi votre mot de passe&nbsp;?{" "}
          <Link
            href={HREF_CONNEXION}
            className="rounded-sm font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Connectez-vous
          </Link>
          .
        </p>
        {motif === "oubli" && (
          <LienBouton
            href={HREF_MOT_DE_PASSE_OUBLIE}
            size="lg"
            className={cn("mt-8", CLASSES_LIEN_BOUTON)}
          >
            Demander un nouveau lien
          </LienBouton>
        )}
        <AideBoutique
          texte={
            motif === "oubli"
              ? "Besoin d'aide ? Appelez la boutique au"
              : "Pour recevoir une nouvelle invitation, appelez la boutique au"
          }
        />
      </>
    );
  }

  if (etape === "cree") {
    return (
      <>
        <IconeEtat>
          <KeyRound />
        </IconeEtat>
        <h1 ref={titreRef} tabIndex={-1} className={classesTitre}>
          {TEXTES[motif].cree}
        </h1>
        <p className={classesIntro}>Vous êtes connecté à votre espace pro.</p>
        <p className="mt-6 rounded-xl border bg-muted/40 p-4 text-pretty">
          {numeroClient ? (
            <>
              Pour vos prochaines connexions&nbsp;: votre numéro client{" "}
              <strong className="font-semibold tabular-nums">
                {numeroClient}
              </strong>{" "}
              et ce mot de passe.
            </>
          ) : (
            "Pour vos prochaines connexions : votre numéro client et ce mot de passe."
          )}
        </p>
        <div className="mt-8 flex flex-col gap-3">
          {accesFord && (
            <LienBouton
              href={HREF_CATALOGUE_FORD}
              size="lg"
              className={CLASSES_LIEN_BOUTON}
            >
              Voir le catalogue FORD
            </LienBouton>
          )}
          <LienBouton
            href={HREF_CATALOGUE}
            variant={accesFord ? "outline" : "default"}
            size="lg"
            className={CLASSES_LIEN_BOUTON}
          >
            Voir le catalogue des clés brevetées
          </LienBouton>
          {!accesFord && (
            <LienBouton
              href="/"
              variant="outline"
              size="lg"
              className={CLASSES_LIEN_BOUTON}
            >
              Retour à l&apos;accueil
            </LienBouton>
          )}
        </div>
      </>
    );
  }

  const longueurAtteinte = motDePasse.length >= LONGUEUR_MINIMALE;
  const correspondent = confirmation !== "" && confirmation === motDePasse;

  return (
    <>
      <h1 ref={titreRef} tabIndex={-1} className={classesTitre}>
        {TEXTES[motif].titre}
      </h1>
      <p className={classesIntro}>{TEXTES[motif].intro}</p>

      <form
        method="post"
        noValidate
        onSubmit={envoyer}
        className="mt-8 flex flex-col gap-6"
      >
        {/* Invisible : le gestionnaire de mots de passe enregistre ainsi le
            mot de passe avec le bon identifiant, celui de la connexion. */}
        {numeroClient && (
          <input
            type="text"
            name="numero-client"
            autoComplete="username"
            value={numeroClient}
            readOnly
            hidden
          />
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="mot-de-passe" className="font-medium">
            Mot de passe
          </label>
          <p
            id="mot-de-passe-regle"
            className={cn(
              "flex items-center gap-1.5 text-sm transition-colors",
              longueurAtteinte ? "text-success" : "text-muted-foreground",
            )}
          >
            {longueurAtteinte ? (
              <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
            ) : (
              <span
                aria-hidden="true"
                className="size-4 shrink-0 rounded-full border-[1.5px] border-current"
              />
            )}
            Au moins {LONGUEUR_MINIMALE} caractères
          </p>
          <ChampMotDePasse
            id="mot-de-passe"
            name="nouveau-mot-de-passe"
            value={motDePasse}
            onChange={(evenement) => {
              setMotDePasse(evenement.target.value);
              effacerErreur("mot-de-passe");
            }}
            required
            autoComplete="new-password"
            aria-invalid={erreursChamps["mot-de-passe"] ? true : undefined}
            aria-describedby={decrirePar(
              erreursChamps["mot-de-passe"] && "mot-de-passe-erreur",
              "mot-de-passe-regle",
            )}
            className={cn(classesChamp, sousEnTete)}
          />
          <MessageChamp
            id="mot-de-passe-erreur"
            message={erreursChamps["mot-de-passe"]}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="confirmation" className="font-medium">
            Confirmez le mot de passe
          </label>
          <ChampMotDePasse
            id="confirmation"
            name="confirmation-mot-de-passe"
            value={confirmation}
            onChange={(evenement) => {
              setConfirmation(evenement.target.value);
              effacerErreur("confirmation");
            }}
            required
            autoComplete="new-password"
            aria-invalid={erreursChamps.confirmation ? true : undefined}
            aria-describedby={decrirePar(
              erreursChamps.confirmation && "confirmation-erreur",
            )}
            className={cn(classesChamp, sousEnTete)}
          />
          {correspondent && (
            <p className="flex items-center gap-1.5 text-sm text-success">
              <Check aria-hidden="true" className="size-4 shrink-0" />
              Les deux mots de passe correspondent.
            </p>
          )}
          <MessageChamp
            id="confirmation-erreur"
            message={erreursChamps.confirmation}
          />
        </div>

        <EncadreErreur ref={alerteRef} message={erreur} />

        <BoutonEnvoi occupe={etape === "enregistrement"}>
          {etape === "enregistrement"
            ? "Enregistrement…"
            : TEXTES[motif].bouton}
        </BoutonEnvoi>
      </form>

      <AideBoutique texte={TEXTES[motif].aide} />
    </>
  );
}
