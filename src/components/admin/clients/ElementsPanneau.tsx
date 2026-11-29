"use client";

import { useId, type ReactNode, type RefObject } from "react";
import { LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// Les pièces communes aux vues du panneau d'un client : l'en-tête et les
// questions posées à son pied.

type PropsEnTete = {
  titre: ReactNode;
  description: ReactNode;
  // Le titre reçoit le focus à l'ouverture : la lecture commence par le haut
  refTitre: RefObject<HTMLHeadingElement | null>;
  onFermer: () => void;
};

export function EnTetePanneau({
  titre,
  description,
  refTitre,
  onFermer,
}: PropsEnTete) {
  return (
    <SheetHeader className="flex-row items-start gap-3 border-b px-5 py-4 sm:px-6">
      <div className="min-w-0 flex-1">
        <SheetTitle
          ref={refTitre}
          tabIndex={-1}
          className="text-lg font-semibold text-balance outline-none"
        >
          {titre}
        </SheetTitle>
        <SheetDescription>{description}</SheetDescription>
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
  );
}

type Action = {
  libelle: string;
  // Le libellé pendant l'envoi
  libelleEnCours: string;
  onClick: () => void;
  destructive?: boolean;
  // La question n'est pas encore tranchée (vérification en cours) : le
  // bouton est là, mais sans effet
  indisponible?: boolean;
};

type PropsConfirmation = {
  question: string;
  detail: ReactNode;
  garder: string;
  onGarder: () => void;
  action: Action | null;
  enCours?: boolean;
};

// Une question posée au pied du panneau : la fiche reste visible au-dessus
export function Confirmation({
  question,
  detail,
  garder,
  onGarder,
  action,
  enCours = false,
}: PropsConfirmation) {
  const id = useId();
  const bloque = enCours || Boolean(action?.indisponible);
  return (
    <div
      role="group"
      aria-labelledby={`${id}-question`}
      className="flex flex-col gap-3"
    >
      <div>
        <p id={`${id}-question`} className="font-semibold text-pretty">
          {question}
        </p>
        {/* Le résultat d'une vérification arrive après coup : il est annoncé */}
        <p
          id={`${id}-detail`}
          aria-live="polite"
          className="mt-0.5 text-sm text-pretty text-muted-foreground"
        >
          {detail}
        </p>
      </div>
      <div className="flex flex-col-reverse gap-2 @sm/pied:flex-row @sm/pied:flex-wrap @sm/pied:justify-end">
        <Button
          type="button"
          variant="outline"
          autoFocus
          aria-describedby={`${id}-detail`}
          onClick={enCours ? undefined : onGarder}
          aria-disabled={enCours || undefined}
        >
          {garder}
        </Button>
        {action ? (
          <Button
            type="button"
            onClick={bloque ? undefined : action.onClick}
            aria-disabled={bloque || undefined}
            className={cn(
              action.destructive &&
                "bg-destructive text-white hover:bg-destructive/90 focus-visible:border-destructive focus-visible:ring-destructive/30",
            )}
          >
            {enCours ? (
              <LoaderCircle
                className="motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : null}
            {enCours ? action.libelleEnCours : action.libelle}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

// Le message d'échec d'une server action, s'il y en a un
export function messageEchec(resultat: { success: boolean }, defaut: string) {
  return "message" in resultat &&
    typeof resultat.message === "string" &&
    resultat.message.trim()
    ? resultat.message
    : defaut;
}

export function ErreurEnvoi({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-pretty text-destructive"
    >
      {message}
    </p>
  );
}
