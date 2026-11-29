"use client";

import { useId, useRef, type ReactNode } from "react";
import { ChevronDown, ImageOff, Search, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Filtres } from "@/lib/admin/filtresCatalogue";
import type { TypeCle } from "@/lib/admin/reglesCatalogue";
import { cn } from "@/lib/utils";

type Props = {
  filtres: Filtres;
  onChanger: (changement: Partial<Filtres>) => void;
  onEffacer: () => void;
  // Les marques du catalogue, chacune avec le nombre de clés qu'elle donnerait
  marques: { nom: string; nombre: number }[];
  nombreSansPhoto: number;
  nombreARevoir: number;
  resume: ReactNode;
  actifs: boolean;
};

const TYPES: { valeur: TypeCle | null; libelle: string }[] = [
  { valeur: null, libelle: "Toutes" },
  { valeur: "INDIVIDUELLE", libelle: "Individuelles" },
  { valeur: "PASSE", libelle: "Passes" },
];

export function FiltresCatalogue({
  filtres,
  onChanger,
  onEffacer,
  marques,
  nombreSansPhoto,
  nombreARevoir,
  resume,
  actifs,
}: Props) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 @3xl/catalogue:flex-row @3xl/catalogue:items-center">
        <div role="search" className="relative w-full @3xl/catalogue:max-w-sm">
          <label htmlFor={`${id}-recherche`} className="sr-only">
            Rechercher une clé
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
            placeholder="Référence, marque ou modèle"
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

        <div className="grid gap-3 @lg/catalogue:grid-cols-[minmax(0,1fr)_auto] @3xl/catalogue:flex @3xl/catalogue:items-center">
          <div className="relative min-w-0 @3xl/catalogue:w-56">
            <label htmlFor={`${id}-marque`} className="sr-only">
              Marque
            </label>
            <select
              id={`${id}-marque`}
              value={filtres.marque ?? ""}
              onChange={(evenement) =>
                onChanger({ marque: evenement.target.value || null })
              }
              className="h-10 w-full cursor-pointer appearance-none truncate rounded-lg border border-input bg-card pr-9 pl-3 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">Toutes les marques</option>
              {marques.map((marque) => (
                <option key={marque.nom} value={marque.nom}>
                  {marque.nom} ({marque.nombre})
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <fieldset className="min-w-0">
            <legend className="sr-only">Type de clé</legend>
            <div className="flex h-10 rounded-lg border bg-card p-1 shadow-xs">
              {TYPES.map((type) => (
                <label
                  key={type.libelle}
                  className="flex flex-1 cursor-pointer items-center justify-center rounded-md px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name={`${id}-type`}
                    checked={filtres.type === type.valeur}
                    onChange={() => onChanger({ type: type.valeur })}
                    className="sr-only"
                  />
                  {type.libelle}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Un filtre qui ne donnerait rien n'est pas proposé, sauf s'il est déjà actif */}
          {nombreSansPhoto > 0 || filtres.sansPhoto ? (
            <Bascule
              active={filtres.sansPhoto}
              onClick={() => onChanger({ sansPhoto: !filtres.sansPhoto })}
              icone={<ImageOff aria-hidden="true" />}
              nombre={nombreSansPhoto}
            >
              Sans photo
            </Bascule>
          ) : null}
          {nombreARevoir > 0 || filtres.aRevoir ? (
            <Bascule
              active={filtres.aRevoir}
              onClick={() => onChanger({ aRevoir: !filtres.aRevoir })}
              icone={
                <TriangleAlert aria-hidden="true" className="text-warning" />
              }
              nombre={nombreARevoir}
            >
              À revoir
            </Bascule>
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

type PropsBascule = {
  active: boolean;
  onClick: () => void;
  icone: ReactNode;
  nombre: number;
  children: ReactNode;
};

function Bascule({ active, onClick, icone, nombre, children }: PropsBascule) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full border bg-card px-3 text-sm shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4",
        active &&
          "border-primary bg-primary/10 text-foreground hover:bg-primary/15",
      )}
    >
      {icone}
      {children}
      <span className="text-muted-foreground tabular-nums">{nombre}</span>
    </button>
  );
}
