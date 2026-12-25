"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ChampMotDePasse } from "@/components/acces-pro/ChampMotDePasse";
import {
  BoutonEnvoi,
  EncadreErreur,
  MessageChamp,
  classesChamp,
  decrirePar,
  sousEnTete,
} from "@/components/acces-pro/BlocsAccesPro";
import { useJetonAntiRobot } from "@/components/commun/useJetonAntiRobot";
import { useDejaTape } from "@/hooks/useDejaTape";
import { destinationSure } from "@/lib/auth/redirection";
import { connecterClientPro } from "@/lib/clients/connexion";
import { cn } from "@/lib/utils";

const HREF_MOT_DE_PASSE_OUBLIE = "/acces-pro/mot-de-passe-oublie";

const MSG_VERIFICATION_IMPOSSIBLE =
  "La vérification anti-robot n'a pas abouti. Rechargez la page, puis réessayez.";
const MSG_ECHEC =
  "La connexion a échoué. Vérifiez votre connexion internet, puis réessayez.";
const MSG_REFUS = "Numéro client ou mot de passe incorrect.";

type Champ = "numero-client" | "mot-de-passe";
type ErreursChamps = Partial<Record<Champ, string>>;

// Dans l'ordre de la page : le focus va au premier champ à corriger
const CHAMPS: Champ[] = ["numero-client", "mot-de-passe"];

// saisie → vérification anti-robot (si son jeton n'est pas encore arrivé)
// → connexion → page suivante, ou retour à la saisie avec un message
type Etape = "saisie" | "verification" | "connexion";

const LIBELLES_BOUTON: Record<Etape, string> = {
  saisie: "Se connecter",
  verification: "Vérification anti-robot…",
  connexion: "Connexion…",
};

export function FormulaireConnexionPro() {
  const antiRobot = useJetonAntiRobot();
  const dejaTape = useDejaTape();
  const [numeroClient, setNumeroClient] = useState(() =>
    dejaTape("numero-client"),
  );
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

  function effacerErreur(champ: Champ) {
    setErreursChamps((actuelles) =>
      actuelles[champ] ? { ...actuelles, [champ]: undefined } : actuelles,
    );
  }

  function echouer(message: string) {
    cibleFocus.current = "alerte";
    setErreur(message);
    setEtape("saisie");
    antiRobot.renouveler();
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (etape !== "saisie") return;

    const numero = numeroClient.trim();
    const manquants: ErreursChamps = {};
    if (numero === "") {
      manquants["numero-client"] = "Saisissez votre numéro client.";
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
      const resultat = await connecterClientPro(numero, motDePasse, jeton);
      if (resultat.success) {
        // Navigation complète (et non router.push) : la session a été créée
        // côté serveur, et le client Supabase du navigateur (menu « Accès
        // pro » de l'en-tête) n'en sait encore rien. Recharger la page lui
        // fait relire les cookies. Le bouton reste en chargement jusque-là.
        const demande = new URLSearchParams(window.location.search).get(
          "redirect",
        );
        window.location.assign(destinationSure(demande));
        return;
      }
      echouer(resultat.message || MSG_REFUS);
    } catch {
      echouer(MSG_ECHEC);
    }
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={envoyer}
      className="mt-8 flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="numero-client" className="font-medium">
          Numéro client
        </label>
        <p id="numero-client-aide" className="text-sm text-muted-foreground">
          Il vous a été communiqué à l&apos;ouverture de votre compte.
        </p>
        <input
          id="numero-client"
          name="numero-client"
          value={numeroClient}
          onChange={(evenement) => {
            setNumeroClient(evenement.target.value);
            effacerErreur("numero-client");
          }}
          required
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={erreursChamps["numero-client"] ? true : undefined}
          aria-describedby={decrirePar(
            erreursChamps["numero-client"] && "numero-client-erreur",
            "numero-client-aide",
          )}
          className={cn(classesChamp, sousEnTete)}
        />
        <MessageChamp
          id="numero-client-erreur"
          message={erreursChamps["numero-client"]}
        />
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
          className={cn(classesChamp, sousEnTete)}
        />
        <MessageChamp
          id="mot-de-passe-erreur"
          message={erreursChamps["mot-de-passe"]}
        />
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

      <p className="text-sm text-pretty text-muted-foreground">
        Première connexion&nbsp;? Choisissez d&apos;abord votre mot de passe
        depuis le lien de votre e-mail d&apos;invitation.
      </p>
    </form>
  );
}
