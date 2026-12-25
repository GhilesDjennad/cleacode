"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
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
import { useJetonAntiRobot } from "@/components/commun/useJetonAntiRobot";
import { Button } from "@/components/ui/button";
import { useDejaTape } from "@/hooks/useDejaTape";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const HREF_CONNEXION = "/acces-pro/login";

// Le lien de l'e-mail mène à la page où l'on choisit le nouveau mot de passe
const CHEMIN_NOUVEAU_MOT_DE_PASSE = "/auth/update-password";

// Repère une faute de frappe (arobase ou point oubliés) sans refuser
// d'adresse valable : la vraie vérification, c'est l'e-mail qui arrive.
const FORME_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MSG_VERIFICATION_IMPOSSIBLE =
  "La vérification anti-robot n'a pas abouti. Rechargez la page, puis réessayez.";
const MSG_ANTI_ROBOT = "La vérification anti-robot a échoué. Réessayez.";
const MSG_LIMITE =
  "Trop de demandes récentes : patientez quelques minutes avant de réessayer.";
const MSG_ECHEC =
  "L'envoi a échoué. Vérifiez votre connexion internet, puis réessayez.";

// saisie → vérification anti-robot (si son jeton n'est pas encore arrivé)
// → envoi → e-mail envoyé, ou retour à la saisie avec un message
type Etape = "saisie" | "verification" | "envoi" | "envoye";

const LIBELLES_BOUTON: Record<Exclude<Etape, "envoye">, string> = {
  saisie: "Envoyer le lien",
  verification: "Vérification anti-robot…",
  envoi: "Envoi…",
};

function decrireRefus(erreur: { code?: string; message: string }) {
  if (
    erreur.code === "over_email_send_rate_limit" ||
    /rate limit/i.test(erreur.message)
  ) {
    return MSG_LIMITE;
  }
  if (erreur.code === "captcha_failed" || /captcha/i.test(erreur.message)) {
    return MSG_ANTI_ROBOT;
  }
  return MSG_ECHEC;
}

function verifierEmail(adresse: string) {
  if (adresse === "") return "Saisissez votre adresse e-mail.";
  if (!FORME_EMAIL.test(adresse)) {
    return "Saisissez une adresse e-mail valide, par exemple nom@entreprise.fr.";
  }
  return undefined;
}

export function FormulaireMotDePasseOublie() {
  const antiRobot = useJetonAntiRobot();
  const dejaTape = useDejaTape();
  const [email, setEmail] = useState(() => dejaTape("email"));
  const [erreurEmail, setErreurEmail] = useState<string>();
  const [erreur, setErreur] = useState<string | null>(null);
  const [etape, setEtape] = useState<Etape>("saisie");
  // Adresse affichée dans la confirmation
  const [adresseEnvoyee, setAdresseEnvoyee] = useState("");

  const titreRef = useRef<HTMLHeadingElement>(null);
  const alerteRef = useRef<HTMLDivElement>(null);
  // Où mettre le focus après le prochain rendu : le champ à corriger,
  // l'encadré d'erreur, ou le titre quand la carte change de contenu
  const cibleFocus = useRef<"email" | "alerte" | "titre" | null>(null);

  useEffect(() => {
    const cible = cibleFocus.current;
    if (!cible) return;
    cibleFocus.current = null;
    if (cible === "titre") titreRef.current?.focus();
    else if (cible === "alerte") alerteRef.current?.focus();
    else document.getElementById("email")?.focus();
  }, [erreurEmail, erreur, etape]);

  function echouer(message: string) {
    cibleFocus.current = "alerte";
    setErreur(message);
    setEtape("saisie");
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (etape !== "saisie") return;

    const adresse = email.trim();
    const probleme = verifierEmail(adresse);
    setErreur(null);
    setErreurEmail(probleme);
    if (probleme) {
      cibleFocus.current = "email";
      return;
    }

    // Clic avant la fin de la vérification anti-robot : on attend son jeton,
    // puis l'envoi part de lui-même, sans second clic.
    let jeton = antiRobot.jetonDisponible();
    if (!jeton) {
      setEtape("verification");
      jeton = await antiRobot.attendreJeton();
    }
    if (!jeton) {
      antiRobot.renouveler();
      echouer(MSG_VERIFICATION_IMPOSSIBLE);
      return;
    }

    setEtape("envoi");
    let refus: string | null = null;
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(
        adresse,
        {
          redirectTo: `${window.location.origin}${CHEMIN_NOUVEAU_MOT_DE_PASSE}`,
          captchaToken: jeton,
        },
      );
      if (error) refus = decrireRefus(error);
    } catch {
      refus = MSG_ECHEC;
    }
    // Un jeton ne sert qu'une fois : on en demande un autre dans tous les cas,
    // pour pouvoir renvoyer à une autre adresse.
    antiRobot.renouveler();

    if (refus) {
      echouer(refus);
      return;
    }
    setAdresseEnvoyee(adresse);
    cibleFocus.current = "titre";
    setEtape("envoye");
  }

  function utiliserAutreAdresse() {
    cibleFocus.current = "email";
    setEtape("saisie");
  }

  // Même message que le compte existe ou non : la page ne révèle pas quelles
  // adresses ont un compte.
  if (etape === "envoye") {
    return (
      <>
        <IconeEtat>
          <MailCheck />
        </IconeEtat>
        <h1 ref={titreRef} tabIndex={-1} className={classesTitre}>
          Vérifiez votre boîte e-mail
        </h1>
        <p className={classesIntro}>
          Si l&apos;adresse{" "}
          <strong className="font-semibold break-all text-foreground">
            {adresseEnvoyee}
          </strong>{" "}
          correspond à un compte professionnel, vous allez recevoir un e-mail
          avec un lien pour choisir un nouveau mot de passe.
        </p>
        <p className="mt-3 text-pretty text-muted-foreground">
          Il peut mettre quelques minutes à arriver&nbsp;: pensez à regarder
          dans vos courriers indésirables.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <LienBouton
            href={HREF_CONNEXION}
            size="lg"
            className="h-11 w-full px-5 text-base motion-safe:active:scale-[0.98]"
          >
            Retour à la connexion
          </LienBouton>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={utiliserAutreAdresse}
            className="h-11 w-full cursor-pointer px-5 text-base motion-safe:active:scale-[0.98]"
          >
            Utiliser une autre adresse
          </Button>
        </div>
        <AideBoutique texte="Rien reçu au bout d'un quart d'heure ? Appelez la boutique au" />
      </>
    );
  }

  return (
    <>
      <Link
        href={HREF_CONNEXION}
        className="-my-3 -ml-0.5 flex w-fit items-center gap-1.5 rounded-sm py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Retour à la connexion
      </Link>

      <h1 ref={titreRef} tabIndex={-1} className={cn("mt-6", classesTitre)}>
        Mot de passe oublié
      </h1>
      <p className={classesIntro}>
        Indiquez l&apos;adresse e-mail de votre compte professionnel&nbsp;: nous
        vous enverrons un lien pour choisir un nouveau mot de passe.
      </p>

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
          <p id="email-aide" className="text-sm text-muted-foreground">
            Celle à laquelle vous avez reçu votre invitation.
          </p>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(evenement) => {
              setEmail(evenement.target.value);
              setErreurEmail(undefined);
            }}
            required
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={erreurEmail ? true : undefined}
            aria-describedby={decrirePar(
              erreurEmail && "email-erreur",
              "email-aide",
            )}
            className={cn(classesChamp, sousEnTete)}
          />
          <MessageChamp id="email-erreur" message={erreurEmail} />
        </div>

        {antiRobot.widget}

        <EncadreErreur ref={alerteRef} message={erreur} />

        <BoutonEnvoi occupe={etape !== "saisie"}>
          {LIBELLES_BOUTON[etape]}
        </BoutonEnvoi>
      </form>

      <AideBoutique texte="Vous ne savez plus quelle adresse utiliser ? Appelez la boutique au" />
    </>
  );
}
