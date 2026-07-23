"use client";

import { useState } from "react";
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
  const [rechercheMarque, setRechercheMarque] = useState("");
  const [rechercheModele, setRechercheModele] = useState("");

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

  const marquesAffichees = marquesDisponibles.filter((m) =>
    m.toLowerCase().includes(rechercheMarque.toLowerCase()),
  );
  const modelesAffiches = modelesDisponibles.filter((m) =>
    m.toLowerCase().includes(rechercheModele.toLowerCase()),
  );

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
          <AccordionTrigger>
            Marque
            {filtres.marques.length > 0 && (
              <span className="text-xs text-muted-foreground">
                ({filtres.marques.length})
              </span>
            )}
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-2">
              <Input
                placeholder="Rechercher une marque..."
                value={rechercheMarque}
                onChange={(e) => setRechercheMarque(e.target.value)}
                className="h-8 text-sm"
              />
              <div className="flex max-h-56 flex-col gap-2 overflow-y-auto">
                {marquesAffichees.length > 0 ? (
                  marquesAffichees.map((marque) => (
                    <label
                      key={marque}
                      className="flex items-center gap-2 text-sm"
                    >
                      <Checkbox
                        checked={filtres.marques.includes(marque)}
                        onCheckedChange={() => toggleMarque(marque)}
                      />
                      {marque}
                    </label>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Aucune marque trouvée.
                  </p>
                )}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="modele">
          <AccordionTrigger>
            Modèle
            {filtres.modeles.length > 0 && (
              <span className="text-xs text-muted-foreground">
                ({filtres.modeles.length})
              </span>
            )}
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-2">
              <Input
                placeholder="Rechercher un modèle..."
                value={rechercheModele}
                onChange={(e) => setRechercheModele(e.target.value)}
                className="h-8 text-sm"
              />
              <div className="flex max-h-56 flex-col gap-2 overflow-y-auto">
                {modelesAffiches.length > 0 ? (
                  modelesAffiches.map((modele) => (
                    <label
                      key={modele}
                      className="flex items-center gap-2 text-sm"
                    >
                      <Checkbox
                        checked={filtres.modeles.includes(modele)}
                        onCheckedChange={() => toggleModele(modele)}
                      />
                      {modele}
                    </label>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Aucun modèle trouvé.
                  </p>
                )}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
