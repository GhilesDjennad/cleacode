"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, RotateCcw } from "lucide-react";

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

  function handleChercher() {
    onChercher(brouillon);
  }

  function handleReinitialiser() {
    setBrouillon(filtresVides);
    onReinitialiser();
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border bg-muted/30 p-4">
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
          value={brouillon.reference}
          onChange={(e) =>
            setBrouillon((p) => ({ ...p, reference: e.target.value }))
          }
          className="w-40"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-muted-foreground">
          Marque
        </label>
        <Select
          value={brouillon.marque === "" ? "toutes" : brouillon.marque}
          onValueChange={(val) =>
            setBrouillon((p) => ({
              ...p,
              marque: val === "toutes" ? "" : (val ?? ""),
            }))
          }
        >
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Marque" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="toutes">Toutes les marques</SelectItem>
            {marquesDisponibles.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-muted-foreground">
          Marque secondaire
        </label>
        <Select
          value={
            brouillon.marqueSecondaire === ""
              ? "toutes"
              : brouillon.marqueSecondaire
          }
          onValueChange={(val) =>
            setBrouillon((p) => ({
              ...p,
              marqueSecondaire: val === "toutes" ? "" : (val ?? ""),
            }))
          }
        >
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Marque secondaire" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="toutes">Toutes</SelectItem>
            {marquesSecondairesDisponibles.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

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
          value={brouillon.modele}
          onChange={(e) =>
            setBrouillon((p) => ({ ...p, modele: e.target.value }))
          }
          className="w-40"
        />
      </div>

      <div className="ml-auto flex gap-2">
        <Button onClick={handleChercher}>
          <Search className="size-4" />
          Chercher
        </Button>
        <Button variant="outline" onClick={handleReinitialiser}>
          <RotateCcw className="size-4" />
          Réinitialiser
        </Button>
      </div>
    </div>
  );
}
