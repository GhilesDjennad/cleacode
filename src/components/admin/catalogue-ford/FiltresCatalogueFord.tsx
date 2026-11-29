"use client";

import { useId, useRef, type ReactNode } from "react";
import { ImageOff, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Filtres } from "@/lib/admin/filtresCatalogueFord";
import { cn } from "@/lib/utils";

type Props = {
  filtres: Filtres;
  onChanger: (changement: Partial<Filtres>) => void;
  onEffacer: () => void;
  // Le nombre de clés sans photo que donnerait la recherche en cours
  nombreSansPhoto: number;
  resume: ReactNode;
  actifs: boolean;
};

export function FiltresCatalogueFord({
  filtres,
  onChanger,
  onEffacer,
  nombreSansPhoto,
  resume,
  actifs,
}: Props) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-3 @3xl/catalogue:flex-row @3xl/catalogue:items-center">
      <div className="flex flex-col gap-3 @lg/catalogue:flex-row @lg/catalogue:items-center">
        <div role="search" className="relative w-full @lg/catalogue:w-96">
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
            placeholder="Référence Cleacode ou Ford"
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

        {/* Un filtre qui ne donnerait rien n'est pas proposé, sauf s'il est déjà actif */}
        {nombreSansPhoto > 0 || filtres.sansPhoto ? (
          <button
            type="button"
            aria-pressed={filtres.sansPhoto}
            onClick={() => onChanger({ sansPhoto: !filtres.sansPhoto })}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-full border bg-card px-3 text-sm whitespace-nowrap shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 @lg/catalogue:self-center [&_svg]:size-4",
              filtres.sansPhoto &&
                "border-primary bg-primary/10 text-foreground hover:bg-primary/15",
            )}
          >
            <ImageOff aria-hidden="true" />
            Sans photo{" "}
            <span className="text-muted-foreground tabular-nums">
              {nombreSansPhoto.toLocaleString("fr-FR")}
            </span>
          </button>
        ) : null}
      </div>

      <div className="flex min-h-8 items-center justify-between gap-3 @3xl/catalogue:ml-auto">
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
