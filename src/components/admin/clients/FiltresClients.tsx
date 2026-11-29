"use client";

import { useId, useRef, type ReactNode } from "react";
import { ArrowUpDown, Car, ChevronDown, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Filtres, Statut, Tri } from "@/lib/admin/filtresClients";
import { cn } from "@/lib/utils";

type Props = {
  filtres: Filtres;
  onChanger: (changement: Partial<Filtres>) => void;
  onEffacer: () => void;
  // Pour chaque statut, le nombre de clients qu'il donnerait avec les autres filtres
  parStatut: Record<Statut, number>;
  nombreFord: number;
  resume: ReactNode;
  actifs: boolean;
};

const STATUTS: { valeur: Statut; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "actifs", libelle: "Actifs" },
  { valeur: "suspendus", libelle: "Suspendus" },
];

const TRIS: { valeur: Tri; libelle: string }[] = [
  { valeur: "recents", libelle: "Les plus récents d'abord" },
  { valeur: "societe", libelle: "Raison sociale, de A à Z" },
  { valeur: "numero", libelle: "Numéro client" },
];

export function FiltresClients({
  filtres,
  onChanger,
  onEffacer,
  parStatut,
  nombreFord,
  resume,
  actifs,
}: Props) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 @3xl/clients:flex-row @3xl/clients:items-center">
        <div role="search" className="relative w-full @3xl/clients:max-w-sm">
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
            placeholder="Société, n° client, e-mail, ville…"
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

        <div className="grid gap-3 @lg/clients:grid-cols-[minmax(0,1fr)_auto] @3xl/clients:flex @3xl/clients:items-center">
          <fieldset className="min-w-0">
            <legend className="sr-only">Statut du compte</legend>
            <div className="flex h-10 rounded-lg border bg-card p-1 shadow-xs">
              {STATUTS.map((statut) => (
                <label
                  key={statut.valeur}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name={`${id}-statut`}
                    checked={filtres.statut === statut.valeur}
                    onChange={() => onChanger({ statut: statut.valeur })}
                    className="sr-only"
                  />
                  {statut.libelle}{" "}
                  <span className="text-xs tabular-nums">
                    {parStatut[statut.valeur].toLocaleString("fr-FR")}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="relative min-w-0 @3xl/clients:w-60">
            <label htmlFor={`${id}-tri`} className="sr-only">
              Trier par
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <select
              id={`${id}-tri`}
              value={filtres.tri}
              onChange={(evenement) =>
                onChanger({ tri: lireTri(evenement.target.value) })
              }
              className="h-10 w-full cursor-pointer appearance-none truncate rounded-lg border border-input bg-card pr-9 pl-9 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {TRIS.map((tri) => (
                <option key={tri.valeur} value={tri.valeur}>
                  {tri.libelle}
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

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Un filtre qui ne donnerait rien n'est pas proposé, sauf s'il est déjà actif */}
          {nombreFord > 0 || filtres.ford ? (
            <button
              type="button"
              aria-pressed={filtres.ford}
              onClick={() => onChanger({ ford: !filtres.ford })}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border bg-card px-3 text-sm shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4",
                filtres.ford &&
                  "border-primary bg-primary/10 text-foreground hover:bg-primary/15",
              )}
            >
              <Car aria-hidden="true" />
              Accès FORD{" "}
              <span className="text-muted-foreground tabular-nums">
                {nombreFord.toLocaleString("fr-FR")}
              </span>
            </button>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <p
            role="status"
            className="text-sm text-muted-foreground tabular-nums"
          >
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
    </div>
  );
}

function lireTri(valeur: string): Tri {
  return valeur === "societe" || valeur === "numero" ? valeur : "recents";
}
