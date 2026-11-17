"use client";

import { useState, type FormEvent } from "react";
import { Search, ListX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ChampMarque } from "@/components/catalogue/ChampMarque";

export type FiltresState = {
  reference: string;
  marque: string;
  marqueSecondaire: string;
  modele: string;
};

const filtresVides: FiltresState = {
  reference: "",
  marque: "",
  marqueSecondaire: "",
  modele: "",
};

type FiltresCatalogueProps = {
  onChercher: (filtres: FiltresState) => void;
  onReinitialiser: () => void;
  marquesDisponibles: string[];
  marquesSecondairesDisponibles: string[];
};

export function FiltresCatalogue({
  onChercher,
  onReinitialiser,
  marquesDisponibles,
  marquesSecondairesDisponibles,
}: FiltresCatalogueProps) {
  const [brouillon, setBrouillon] = useState<FiltresState>(filtresVides);

  // Un vrai <form> : la touche Entrée lance la recherche, comme le bouton « Chercher »
  function handleChercher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onChercher(brouillon);
  }

  function handleReinitialiser() {
    setBrouillon(filtresVides);
    onReinitialiser();
  }

  return (
    <form
      role="search"
      aria-label="Filtrer le catalogue"
      onSubmit={handleChercher}
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end"
    >
      <div className="flex flex-col gap-1.5">
        <label
          className="text-xs font-medium text-muted-foreground"
          htmlFor="reference"
        >
          Référence
        </label>
        <Input
          id="reference"
          placeholder="Ex: C20AY1"
          autoComplete="off"
          spellCheck={false}
          value={brouillon.reference}
          onChange={(e) =>
            setBrouillon((p) => ({ ...p, reference: e.target.value }))
          }
          className="w-full sm:w-40"
        />
      </div>

      <ChampMarque
        id="marque"
        label="Marque"
        placeholder="Rechercher une marque..."
        libelleToutes="Toutes les marques"
        marques={marquesDisponibles}
        valeur={brouillon.marque}
        onChange={(marque) => setBrouillon((p) => ({ ...p, marque }))}
      />

      <ChampMarque
        id="marque-secondaire"
        label="Marque secondaire"
        placeholder="Rechercher..."
        libelleToutes="Toutes"
        marques={marquesSecondairesDisponibles}
        valeur={brouillon.marqueSecondaire}
        onChange={(marqueSecondaire) =>
          setBrouillon((p) => ({ ...p, marqueSecondaire }))
        }
      />

      <div className="flex flex-col gap-1.5">
        <label
          className="text-xs font-medium text-muted-foreground"
          htmlFor="modele"
        >
          Modèle
        </label>
        <Input
          id="modele"
          placeholder="Ex: PROTEC"
          autoComplete="off"
          spellCheck={false}
          value={brouillon.modele}
          onChange={(e) =>
            setBrouillon((p) => ({ ...p, modele: e.target.value }))
          }
          className="w-full sm:w-40"
        />
      </div>

      <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
        <Button
          type="submit"
          className="w-full cursor-pointer motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97] sm:w-auto"
        >
          <Search className="size-4" aria-hidden="true" />
          Chercher
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleReinitialiser}
          className="w-full cursor-pointer motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97] sm:w-auto"
        >
          <ListX className="size-4" aria-hidden="true" />
          Supprimer les filtres
        </Button>
      </div>
    </form>
  );
}
