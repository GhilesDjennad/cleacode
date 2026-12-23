"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { sessionAdminActive } from "@/lib/admin/session";

// Une session se vérifie au retour sur l'onglet, et toutes les cinq minutes
const INTERVALLE = 5 * 60 * 1000;

// Prévient l'admin que sa session est terminée avant qu'il n'envoie quoi que ce
// soit. Il se reconnecte dans un autre onglet : la page, et ce qu'il y a saisi,
// ne bougent pas. À son retour, le message se ferme tout seul.
export function VeilleSession() {
  const [terminee, setTerminee] = useState(false);
  const enCours = useRef(false);

  useEffect(() => {
    async function verifier() {
      if (document.visibilityState !== "visible" || enCours.current) return;
      enCours.current = true;
      try {
        setTerminee(!(await sessionAdminActive()));
      } catch {
        // Réseau coupé : on ne sait pas, on ne dit rien
      } finally {
        enCours.current = false;
      }
    }

    const minuteur = setInterval(verifier, INTERVALLE);
    document.addEventListener("visibilitychange", verifier);
    window.addEventListener("focus", verifier);
    return () => {
      clearInterval(minuteur);
      document.removeEventListener("visibilitychange", verifier);
      window.removeEventListener("focus", verifier);
    };
  }, []);

  return (
    <AlertDialog open={terminee}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Votre session a expiré</AlertDialogTitle>
          <AlertDialogDescription>
            Reconnectez-vous dans un nouvel onglet, puis revenez ici&nbsp;: ce
            que vous avez saisi sur cette page est conservé.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <a
            href="/admin/login"
            target="_blank"
            rel="noopener"
            className={buttonVariants()}
          >
            Se reconnecter
            <ExternalLink aria-hidden="true" />
            <span className="sr-only">(nouvel onglet)</span>
          </a>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
