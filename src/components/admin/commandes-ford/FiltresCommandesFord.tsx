"use client";

import { useId, useRef, type ReactNode } from "react";
import { CalendarDays, ChevronDown, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Facturation, Filtres } from "@/lib/admin/affichageCommandesFord";

type Etat = "toutes" | Facturation;

type Props = {
  filtres: Filtres;
  onChanger: (changement: Partial<Filtres>) => void;
  onEffacer: () => void;
  // Pour chaque état de facturation, le nombre de commandes qu'il donnerait
  // avec les autres filtres
  parEtat: Record<Etat, number>;
  // Les années des commandes, chacune avec le nombre de commandes qu'elle donnerait
  annees: { annee: string; nombre: number }[];
  resume: ReactNode;
  actifs: boolean;
};

const ETATS: { valeur: Etat; libelle: string }[] = [
  { valeur: "toutes", libelle: "Toutes" },
  { valeur: "a-facturer", libelle: "À facturer" },
  { valeur: "facturees", libelle: "Facturées" },
];

export function FiltresCommandesFord({
  filtres,
  onChanger,
  onEffacer,
  parEtat,
  annees,
  resume,
  actifs,
}: Props) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 @3xl/commandes:flex-row @3xl/commandes:items-center">
        <div role="search" className="relative w-full @3xl/commandes:max-w-sm">
          <label htmlFor={`${id}-recherche`} className="sr-only">
            Rechercher une commande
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
            placeholder="Client, n° client ou référence"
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

        <div className="grid gap-3 @lg/commandes:grid-cols-[minmax(0,1fr)_auto] @3xl/commandes:flex @3xl/commandes:items-center">
          <fieldset className="min-w-0">
            <legend className="sr-only">Facturation</legend>
            <div className="flex h-10 rounded-lg border bg-card p-1 shadow-xs">
              {ETATS.map((etat) => (
                <label
                  key={etat.valeur}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name={`${id}-facturation`}
                    checked={(filtres.facturation ?? "toutes") === etat.valeur}
                    onChange={() =>
                      onChanger({
                        facturation:
                          etat.valeur === "toutes" ? null : etat.valeur,
                      })
                    }
                    className="sr-only"
                  />
                  {etat.libelle}{" "}
                  <span className="text-xs tabular-nums">
                    {parEtat[etat.valeur].toLocaleString("fr-FR")}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="relative min-w-0 @lg/commandes:w-52">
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
                  {annee} ({nombre.toLocaleString("fr-FR")})
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2">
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
