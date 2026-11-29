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
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const LONGUEUR_MINIMALE = 8;
const HREF_CONNEXION = "/acces-pro/login";
const HREF_CATALOGUE = "/cles-brevetees/catalogue";

const MSG_ECHEC =
  "L'enregistrement a échoué. Réessayez dans un instant ; si le problème continue, appelez la boutique.";

type Champ = "mot-de-passe" | "confirmation";
type ErreursChamps = Partial<Record<Champ, string>>;

// Dans l'ordre de la page : le focus va au premier champ à corriger
const CHAMPS: Champ[] = ["mot-de-passe", "confirmation"];

// saisie → enregistrement → mot de passe créé. « lien-invalide » : le lien
// d'invitation a expiré ou a déjà servi, vu dès l'arrivée ou à l'envoi.
type Etape = "saisie" | "enregistrement" | "cree" | "lien-invalide";

type ErreurSupabase = { code?: string; message: string };

// Le lien d'invitation ouvre une session : sans elle, pas de mot de passe
function lienExpire(erreur: ErreurSupabase) {
  return (
    erreur.code === "session_not_found" ||
    /session missing/i.test(erreur.message)
  );
}

// Refus qui portent sur le mot de passe lui-même : affichés sous le champ
function decrireRefus(erreur: ErreurSupabase) {
  const longueur = /at least (\d+) characters/i.exec(erreur.message);
  if (longueur) {
    return `Le mot de passe doit contenir au moins ${longueur[1]} caractères.`;
  }
  if (erreur.code === "weak_password") {
    return "Ce mot de passe est trop facile à deviner : choisissez-en un autre.";
  }
  if (erreur.code === "same_password") {
    return "Choisissez un mot de passe différent de l'ancien.";
  }
  return undefined;
}

function verifier(motDePasse: string, confirmation: string): ErreursChamps {
  if (motDePasse === "")
    return { "mot-de-passe": "Choisissez un mot de passe." };
  if (motDePasse.length < LONGUEUR_MINIMALE) {
    return {
      "mot-de-passe": `Le mot de passe doit contenir au moins ${LONGUEUR_MINIMALE} caractères.`,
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

export function FormulaireCreationMotDePasse() {
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreursChamps, setErreursChamps] = useState<ErreursChamps>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [etape, setEtape] = useState<Etape>("saisie");
  // Identifiant de connexion du client, lu une fois la session confirmée
  const [numeroClient, setNumeroClient] = useState<string | null>(null);

  const titreRef = useRef<HTMLHeadingElement>(null);
  const alerteRef = useRef<HTMLDivElement>(null);
  // Où mettre le focus après le prochain rendu : le champ à corriger,
  // l'encadré d'erreur, ou le titre quand la carte change de contenu
  const cibleFocus = useRef<Champ | "alerte" | "titre" | null>(null);

  // Le lien est vérifié dès l'arrivée : expiré, la page le dit tout de suite
  // au lieu d'un échec après la saisie.
  useEffect(() => {
    let actif = true;
    const supabase = createClient();
    (async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!actif) return;
      if (!data.user) {
        // Une panne réseau n'est pas un lien expiré : le formulaire reste
        if (!error || lienExpire(error)) setEtape("lien-invalide");
        return;
      }
      // Le numéro client sert d'identifiant à la connexion : rappelé après la
      // création, et enregistré avec le mot de passe par le navigateur.
      const { data: client } = await supabase
        .from("clients")
        .select("numero_client")
        .eq("auth_user_id", data.user.id)
        .maybeSingle();
      if (actif && client?.numero_client) setNumeroClient(client.numero_client);
    })();
    return () => {
      actif = false;
    };
  }, []);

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
      const { error } = await createClient().auth.updateUser({
        password: motDePasse,
      });
      if (!error) {
        cibleFocus.current = "titre";
        setEtape("cree");
        return;
      }
      if (lienExpire(error)) {
        cibleFocus.current = "titre";
        setEtape("lien-invalide");
        return;
      }
      const refus = decrireRefus(error);
      if (refus) {
        cibleFocus.current = "mot-de-passe";
        setErreursChamps({ "mot-de-passe": refus });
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
        <p className={classesIntro}>
          Le lien de votre invitation a expiré, ou il a déjà servi.
        </p>
        <p className="mt-3 text-pretty text-muted-foreground">
          Vous avez déjà créé votre mot de passe&nbsp;?{" "}
          <Link
            href={HREF_CONNEXION}
            className="rounded-sm font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Connectez-vous
          </Link>
          .
        </p>
        <AideBoutique texte="Pour recevoir une nouvelle invitation, appelez la boutique au" />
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
          Votre mot de passe est créé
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
          <LienBouton
            href={HREF_CATALOGUE}
            size="lg"
            className="h-11 w-full px-5 text-base motion-safe:active:scale-[0.98]"
          >
            Voir le catalogue des clés brevetées
          </LienBouton>
          <LienBouton
            href="/"
            variant="outline"
            size="lg"
            className="h-11 w-full px-5 text-base motion-safe:active:scale-[0.98]"
          >
            Retour à l&apos;accueil
          </LienBouton>
        </div>
      </>
    );
  }

  const longueurAtteinte = motDePasse.length >= LONGUEUR_MINIMALE;
  const correspondent = confirmation !== "" && confirmation === motDePasse;

  return (
    <>
      <h1 ref={titreRef} tabIndex={-1} className={classesTitre}>
        Créez votre mot de passe
      </h1>
      <p className={classesIntro}>
        Dernière étape avant d&apos;accéder à votre espace pro. Ensuite, vous
        vous connecterez avec votre numéro client et ce mot de passe.
      </p>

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
            : "Créer mon mot de passe"}
        </BoutonEnvoi>
      </form>

      <AideBoutique texte="Un souci avec votre invitation ? Appelez la boutique au" />
    </>
  );
}
