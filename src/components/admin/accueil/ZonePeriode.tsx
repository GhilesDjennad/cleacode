"use client";

import {
  createContext,
  use,
  useTransition,
  type ReactNode,
  type TransitionStartFunction,
} from "react";
import { cn } from "@/lib/utils";

// Relie le choix de la période aux chiffres : pendant que le serveur calcule
// la nouvelle période, les anciens chiffres restent affichés, estompés.

type Zone = { enCours: boolean; demarrer: TransitionStartFunction };

const ContexteZone = createContext<Zone | null>(null);

export function ZonePeriode({ children }: { children: ReactNode }) {
  const [enCours, demarrer] = useTransition();
  return <ContexteZone value={{ enCours, demarrer }}>{children}</ContexteZone>;
}

export function useZonePeriode() {
  const zone = use(ContexteZone);
  if (!zone) throw new Error("useZonePeriode s'utilise dans <ZonePeriode>.");
  return zone;
}

export function ResultatsPeriode({ children }: { children: ReactNode }) {
  const { enCours } = useZonePeriode();
  return (
    <div
      aria-busy={enCours || undefined}
      className={cn(
        "transition-opacity duration-200 motion-reduce:transition-none",
        enCours && "opacity-60",
      )}
    >
      {children}
    </div>
  );
}
