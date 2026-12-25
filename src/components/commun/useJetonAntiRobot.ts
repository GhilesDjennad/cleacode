"use client";

import { useEffect, useRef } from "react";
import { useCaptcha } from "@/components/commun/useCaptcha";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";

// Le jeton arrive en général une à deux secondes après l'ouverture de la page.
// Passé ce délai, on considère que la vérification a échoué.
const DELAI_MAX_JETON_MS = 15_000;

// Le widget ne se charge pas toujours : bloqueur de publicité, panne…
export const MESSAGE_SANS_JETON = `La vérification anti-robot ne s'est pas chargée. Un bloqueur de publicité l'empêche peut-être : désactivez-le pour ce site, puis rechargez la page. Vous pouvez aussi nous appeler au ${CONTACT_BOUTIQUE.telephoneAffiche.replaceAll(" ", "\u00a0")}.`;

const patienter = (millisecondes: number) =>
  new Promise((suite) => setTimeout(suite, millisecondes));

// Le jeton anti-robot, lu au moment de l'envoi : un clic qui précède la fin de
// la vérification attend le jeton au lieu d'échouer ou d'être ignoré.
export function useJetonAntiRobot() {
  const captcha = useCaptcha();

  // Dernier jeton connu : l'attente le relit, alors que la valeur reçue au
  // moment du clic, elle, ne change plus.
  const jetonRef = useRef<string | null>(captcha.jeton ?? null);
  useEffect(() => {
    jetonRef.current = captcha.jeton ?? null;
  }, [captcha.jeton]);

  return {
    widget: captcha.widget,
    // Le jeton s'il est déjà là, sans attendre
    jetonDisponible: () => jetonRef.current,
    // Le jeton dès qu'il arrive, ou null au bout de 15 s
    attendreJeton: async () => {
      const limite = Date.now() + DELAI_MAX_JETON_MS;
      while (!jetonRef.current && Date.now() < limite) await patienter(200);
      return jetonRef.current;
    },
    // Un jeton ne sert qu'une fois : après chaque envoi, on en demande un autre
    renouveler: () => {
      jetonRef.current = null;
      captcha.reinitialiser();
    },
  };
}
