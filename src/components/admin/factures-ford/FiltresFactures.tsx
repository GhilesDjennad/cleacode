"use client";

import { useId, useRef, type ReactNode } from "react";
import { CalendarDays, ChevronDown, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Filtres } from "@/lib/admin/affichageFacturesFord";

type Props = {
  filtres: Filtres;
  onChanger: (changement: Partial<Filtres>) => void;
  onEffacer: () => void;
  // Les années des factures, chacune avec le nombre de factures qu'elle
  // donnerait avec la recherche en cours
  annees: { annee: string; nombre: number }[];
  resume: ReactNode;
  actifs: boolean;
};

export function FiltresFactures({
  filtres,
  onChanger,
  onEffacer,
  annees,
  resume,
  actifs,
}: Props) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-3 @3xl/factures:flex-row @3xl/factures:items-center @3xl/factures:justify-between">
      <div className="flex flex-col gap-3 @lg/factures:flex-row @lg/factures:items-center">
        <div role="search" className="relative w-full @lg/factures:w-80">
          <label htmlFor={`${id}-recherche`} className="sr-only">
            Rechercher un client
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            ref={champ}
            id={`${id}-recherche`}
            type="search"
            value={filtres.recherche}
            onChange={(evenement) =>
              onChanger({ recherche: evenement.target.value })
            }
            placeholder="Client ou n° client"
            autoComplete="off"
            spellCheck={false}
            className="h-10 bg-card pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
          />
          {filtres.recherche ? (
            <button
              type="button"
              onClick={() => {
                onChanger({ recherche: "" });
                champ.current?.focus();
              }}
              className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <X className="size-4" aria-hidden="true" />
              <span className="sr-only">Effacer la recherche</span>
            </button>
          ) : null}
        </div>

        <div className="relative @lg/factures:w-52">
          <label htmlFor={`${id}-annee`} className="sr-only">
            Année
          </label>
          <CalendarDays
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <select
            id={`${id}-annee`}
            value={filtres.annee ?? ""}
            onChange={(evenement) =>
              onChanger({ annee: evenement.target.value || null })
            }
            className="h-10 w-full cursor-pointer appearance-none truncate rounded-lg border border-input bg-card pr-9 pl-9 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Toutes les années</option>
            {annees.map(({ annee, nombre }) => (
              <option key={annee} value={annee}>
                {annee} ({nombre})
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 @3xl/factures:justify-end">
        <p role="status" className="text-sm text-muted-foreground tabular-nums">
          {resume}
        </p>
        {actifs ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onEffacer}
            className="-mr-2"
          >
            Effacer les filtres
          </Button>
        ) : null}
      </div>
    </div>
  );
}
