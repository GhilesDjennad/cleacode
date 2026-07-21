"use client";

import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Search } from "lucide-react";

export type FiltresState = {
  recherche: string;
  marques: string[];
  modeles: string[];
};

type FiltresProps = {
  filtres: FiltresState;
  onFiltresChange: (filtres: FiltresState) => void;
  marquesDisponibles: string[];
  modelesDisponibles: string[];
};

export function Filtres({
  filtres,
  onFiltresChange,
  marquesDisponibles,
  modelesDisponibles,
}: FiltresProps) {
  function toggleMarque(marque: string) {
    const marques = filtres.marques.includes(marque)
      ? filtres.marques.filter((m) => m !== marque)
      : [...filtres.marques, marque];
    onFiltresChange({ ...filtres, marques });
  }

  function toggleModele(modele: string) {
    const modeles = filtres.modeles.includes(modele)
      ? filtres.modeles.filter((m) => m !== modele)
      : [...filtres.modeles, modele];
    onFiltresChange({ ...filtres, modeles });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Recherche libre */}
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input
          placeholder="Référence, modèle..."
          className="pl-8"
          value={filtres.recherche}
          onChange={(e) =>
            onFiltresChange({ ...filtres, recherche: e.target.value })
          }
        />
      </div>

      <Accordion multiple defaultValue={["marque", "modele"]}>
        <AccordionItem value="marque">
          <AccordionTrigger>Marque</AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-2">
              {marquesDisponibles.map((marque) => (
                <label key={marque} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={filtres.marques.includes(marque)}
                    onCheckedChange={() => toggleMarque(marque)}
                  />
                  {marque}
                </label>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="modele">
          <AccordionTrigger>Modèle</AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-2">
              {modelesDisponibles.map((modele) => (
                <label key={modele} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={filtres.modeles.includes(modele)}
                    onCheckedChange={() => toggleModele(modele)}
                  />
                  {modele}
                </label>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
