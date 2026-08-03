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

export type FiltresTelecommandesState = {
  marque: string;
  original: string;
  nombreBoutons: string;
};

const filtresVides: FiltresTelecommandesState = {
  marque: "",
  original: "",
  nombreBoutons: "",
};

type FiltresTelecommandesProps = {
  onChercher: (filtres: FiltresTelecommandesState) => void;
  onReinitialiser: () => void;
  marquesDisponibles: string[];
  nombresBoutonsDisponibles: number[];
};

export function FiltresTelecommandes({
  onChercher,
  onReinitialiser,
  marquesDisponibles,
  nombresBoutonsDisponibles,
}: FiltresTelecommandesProps) {
  const [brouillon, setBrouillon] =
    useState<FiltresTelecommandesState>(filtresVides);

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
        <label
          className="text-xs font-medium text-muted-foreground"
          htmlFor="original"
        >
          Originale
        </label>
        <Input
          id="original"
          placeholder="Ex: TC4E"
          value={brouillon.original}
          onChange={(e) =>
            setBrouillon((p) => ({ ...p, original: e.target.value }))
          }
          className="w-40"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-muted-foreground">
          Nombre de boutons
        </label>
        <Select
          value={
            brouillon.nombreBoutons === "" ? "tous" : brouillon.nombreBoutons
          }
          onValueChange={(val) =>
            setBrouillon((p) => ({
              ...p,
              nombreBoutons: val === "tous" ? "" : (val ?? ""),
            }))
          }
        >
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Boutons" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous</SelectItem>
            {nombresBoutonsDisponibles.map((n) => (
              <SelectItem key={n} value={n.toString()}>
                {n}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
