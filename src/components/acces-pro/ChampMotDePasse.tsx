"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react";
import { ArrowBigUpDash, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type ChampMotDePasseProps = Omit<ComponentProps<"input">, "type" | "ref"> & {
  id: string;
};

// Champ mot de passe avec un bouton pour l'afficher, et une alerte quand la
// touche Verr. Maj est activée (cause fréquente de mot de passe refusé).
export function ChampMotDePasse({
  id,
  className,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: ChampMotDePasseProps) {
  const champRef = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  const [verrMaj, setVerrMaj] = useState(false);
  // Annonce aux lecteurs d'écran, seulement après un clic sur le bouton
  const [annonce, setAnnonce] = useState("");

  // Masqué à l'envoi : le navigateur voit ainsi un mot de passe, qu'il propose
  // d'enregistrer, et non un texte qu'il garderait dans l'historique de saisie.
  useEffect(() => {
    const formulaire = champRef.current?.form;
    if (!formulaire) return;
    const masquer = () => {
      setVisible(false);
      setAnnonce("");
    };
    formulaire.addEventListener("submit", masquer);
    return () => formulaire.removeEventListener("submit", masquer);
  }, []);

  function basculer() {
    const prochain = !visible;
    setVisible(prochain);
    setAnnonce(prochain ? "Mot de passe affiché." : "Mot de passe masqué.");
  }

  function suivreVerrMaj(evenement: KeyboardEvent<HTMLInputElement>) {
    setVerrMaj(evenement.getModifierState("CapsLock"));
  }

  return (
    <div>
      <div className="relative">
        <input
          {...props}
          ref={champRef}
          id={id}
          type={visible ? "text" : "password"}
          onKeyDown={(evenement) => {
            suivreVerrMaj(evenement);
            onKeyDown?.(evenement);
          }}
          onKeyUp={(evenement) => {
            suivreVerrMaj(evenement);
            onKeyUp?.(evenement);
          }}
          onBlur={(evenement) => {
            setVerrMaj(false);
            onBlur?.(evenement);
          }}
          className={cn(className, "pr-12")}
        />
        <button
          type="button"
          onClick={basculer}
          aria-controls={id}
          aria-label={
            visible ? "Masquer le mot de passe" : "Afficher le mot de passe"
          }
          className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          {visible ? (
            <EyeOff aria-hidden="true" className="size-5" />
          ) : (
            <Eye aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      {verrMaj && (
        <p className="mt-2 flex gap-1.5 text-sm font-medium text-warning">
          <ArrowBigUpDash
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          La touche Verr. Maj est activée.
        </p>
      )}
      <span aria-live="polite" className="sr-only">
        {annonce}
      </span>
    </div>
  );
}
