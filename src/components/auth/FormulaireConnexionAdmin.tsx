"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import type { AuthError } from "@supabase/supabase-js";
import { ChampMotDePasse } from "@/components/acces-pro/ChampMotDePasse";
import {
  BoutonEnvoi,
  EncadreErreur,
  MessageChamp,
  classesChamp,
  decrirePar,
} from "@/components/acces-pro/BlocsAccesPro";
import { useJetonAntiRobot } from "@/components/commun/useJetonAntiRobot";
import { useDejaTape } from "@/hooks/useDejaTape";
import { createClient } from "@/lib/supabase/client";

const HREF_MOT_DE_PASSE_OUBLIE = "/auth/forgot-password";
const TABLEAU_DE_BORD = "/admin";

const FORME_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Le même message, que l'e-mail ou le mot de passe soit faux : il ne doit
// pas révéler qu'un compte existe.
const MSG_REFUS = "E-mail ou mot de passe incorrect.";
const MSG_TROP_DE_TENTATIVES =
  "Trop de tentatives de connexion. Patientez quelques minutes, puis réessayez.";
const MSG_ANTI_ROBOT = "La vérification anti-robot a échoué. Réessayez.";
const MSG_VERIFICATION_IMPOSSIBLE =
  "La vérification anti-robot n'a pas abouti. Rechargez la page, puis réessayez.";
const MSG_NON_ACTIVE =
  "Ce compte n'est pas encore activé\u00a0: ouvrez d'abord le lien reçu par e-mail.";
const MSG_HORS_LIGNE =
  "La connexion a échoué. Vérifiez votre connexion internet, puis réessayez.";
const MSG_INDISPONIBLE =
  "Le service de connexion ne répond pas. Réessayez dans quelques minutes.";

// Le message à afficher pour un refus de Supabase, d'après son code
function messageRefus(erreur: AuthError) {
  switch (erreur.code) {
    case "invalid_credentials":
      return MSG_REFUS;
    case "over_request_rate_limit":
      return MSG_TROP_DE_TENTATIVES;
    case "captcha_failed":
      return MSG_ANTI_ROBOT;
    case "email_not_confirmed":
      return MSG_NON_ACTIVE;
  }
  if (erreur.status === 429) return MSG_TROP_DE_TENTATIVES;
  // Pas de réponse du serveur : réseau coupé
  if (!erreur.status) return MSG_HORS_LIGNE;
  // Anciennes versions du serveur, sans code
  if (erreur.message === "Invalid login credentials") return MSG_REFUS;
  return MSG_INDISPONIBLE;
}

// Après la connexion : la page de l'administration demandée avant
// (?redirect=/admin/…), sinon le tableau de bord. Jamais une adresse hors
// de l'administration.
function destination() {
  const demande =
    new URLSearchParams(window.location.search).get("redirect") ?? "";
  return demande === TABLEAU_DE_BORD ||
    demande.startsWith(`${TABLEAU_DE_BORD}/`)
    ? demande
    : TABLEAU_DE_BORD;
}

type Champ = "email" | "mot-de-passe";
type ErreursChamps = Partial<Record<Champ, string>>;

// Dans l'ordre de la page : le focus va au premier champ à corriger
const CHAMPS: Champ[] = ["email", "mot-de-passe"];

// saisie → vérification anti-robot (si son jeton n'est pas encore arrivé)
// → connexion → administration, ou retour à la saisie avec un message
type Etape = "saisie" | "verification" | "connexion";

const LIBELLES_BOUTON: Record<Etape, string> = {
  saisie: "Se connecter",
  verification: "Vérification anti-robot…",
  connexion: "Connexion…",
};

export function FormulaireConnexionAdmin() {
  const antiRobot = useJetonAntiRobot();
  const dejaTape = useDejaTape();
  const [email, setEmail] = useState(() => dejaTape("email"));
  const [motDePasse, setMotDePasse] = useState(() => dejaTape("mot-de-passe"));
  const [erreursChamps, setErreursChamps] = useState<ErreursChamps>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [etape, setEtape] = useState<Etape>("saisie");

  const alerteRef = useRef<HTMLDivElement>(null);
  // Après un envoi refusé : le premier champ à corriger, ou l'encadré d'erreur
  const cibleFocus = useRef<Champ | "alerte" | null>(null);

  useEffect(() => {
    const cible = cibleFocus.current;
    if (!cible) return;
    cibleFocus.current = null;
    if (cible === "alerte") alerteRef.current?.focus();
    else document.getElementById(cible)?.focus();
  }, [erreursChamps, erreur]);

  // Retour arrière depuis l'administration : le navigateur peut restaurer la
  // page telle qu'il l'a quittée, bouton en chargement compris.
  useEffect(() => {
    function auRetour(evenement: PageTransitionEvent) {
      if (evenement.persisted) setEtape("saisie");
    }
    window.addEventListener("pageshow", auRetour);
    return () => window.removeEventListener("pageshow", auRetour);
  }, []);

  function effacerErreur(champ: Champ) {
    setErreursChamps((actuelles) =>
      actuelles[champ] ? { ...actuelles, [champ]: undefined } : actuelles,
    );
  }

  // Un jeton anti-robot ne sert qu'une fois : on en redemande un
  function echouer(message: string) {
    cibleFocus.current = "alerte";
    setErreur(message);
    setEtape("saisie");
    antiRobot.renouveler();
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (etape !== "saisie") return;

    const adresse = email.trim();
    const manquants: ErreursChamps = {};
    if (adresse === "") {
      manquants.email = "Saisissez votre adresse e-mail.";
    } else if (!FORME_EMAIL.test(adresse)) {
      manquants.email =
        "Cette adresse e-mail semble incomplète. Exemple\u00a0: nom@exemple.fr";
    }
    if (motDePasse === "") {
      manquants["mot-de-passe"] = "Saisissez votre mot de passe.";
    }

    const premierManquant = CHAMPS.find((champ) => manquants[champ]);
    setErreur(null);
    if (premierManquant) {
      cibleFocus.current = premierManquant;
      setErreursChamps(manquants);
      return;
    }
    setErreursChamps({});

    // Clic avant la fin de la vérification anti-robot : on attend son jeton,
    // puis la connexion part d'elle-même, sans second clic.
    let jeton = antiRobot.jetonDisponible();
    if (!jeton) {
      setEtape("verification");
      jeton = await antiRobot.attendreJeton();
    }
    if (!jeton) {
      echouer(MSG_VERIFICATION_IMPOSSIBLE);
      return;
    }

    setEtape("connexion");
    try {
      const { error } = await createClient().auth.signInWithPassword({
        email: adresse,
        password: motDePasse,
        options: { captchaToken: jeton },
      });
      if (error) {
        echouer(messageRefus(error));
        return;
      }
      // Le jeton a servi : un nouveau sera prêt si l'on revient ici
      antiRobot.renouveler();
      // Navigation complète (et non router.push) : les pages serveur de
      // l'administration lisent ainsi les cookies de la nouvelle session.
      // Le bouton reste en chargement jusque-là.
      window.location.assign(destination());
    } catch {
      echouer(MSG_HORS_LIGNE);
    }
  }

  return (
    // method="post" : si le formulaire part avant le chargement du
    // JavaScript, le navigateur l'envoie lui-même. En GET (sa valeur par
    // défaut), le mot de passe finirait dans l'adresse, donc dans
    // l'historique et les journaux du serveur.
    <form
      method="post"
      noValidate
      onSubmit={envoyer}
      className="mt-8 flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="font-medium">
          Adresse e-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(evenement) => {
            setEmail(evenement.target.value);
            effacerErreur("email");
          }}
          required
          // « username » : reconnu par les gestionnaires de mots de passe
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={erreursChamps.email ? true : undefined}
          aria-describedby={decrirePar(erreursChamps.email && "email-erreur")}
          className={classesChamp}
        />
        <MessageChamp id="email-erreur" message={erreursChamps.email} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="mot-de-passe" className="font-medium">
          Mot de passe
        </label>
        <ChampMotDePasse
          id="mot-de-passe"
          name="mot-de-passe"
          value={motDePasse}
          onChange={(evenement) => {
            setMotDePasse(evenement.target.value);
            effacerErreur("mot-de-passe");
          }}
          required
          autoComplete="current-password"
          aria-invalid={erreursChamps["mot-de-passe"] ? true : undefined}
          aria-describedby={decrirePar(
            erreursChamps["mot-de-passe"] && "mot-de-passe-erreur",
          )}
          className={classesChamp}
        />
        <MessageChamp
          id="mot-de-passe-erreur"
          message={erreursChamps["mot-de-passe"]}
        />
        {/* Après le champ : la touche Tab va de l'e-mail au mot de passe */}
        <Link
          href={HREF_MOT_DE_PASSE_OUBLIE}
          className="w-fit rounded-sm text-sm font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Mot de passe oublié&nbsp;?
        </Link>
      </div>

      {antiRobot.widget}

      <EncadreErreur ref={alerteRef} message={erreur} />

      <BoutonEnvoi occupe={etape !== "saisie"}>
        {LIBELLES_BOUTON[etape]}
      </BoutonEnvoi>
    </form>
  );
}
