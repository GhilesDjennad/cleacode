"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ListX } from "lucide-react";

export type FiltresFordState = {
  reference: string;
};

const filtresVides: FiltresFordState = { reference: "" };

type FiltresFordProps = {
  onChercher: (filtres: FiltresFordState) => void;
  onReinitialiser: () => void;
};

export function FiltresFord({ onChercher, onReinitialiser }: FiltresFordProps) {
  const [brouillon, setBrouillon] = useState<FiltresFordState>(filtresVides);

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
          Référence Ford
        </label>
        <Input
          id="reference"
          placeholder="Ex: 1234567"
          value={brouillon.reference}
          onChange={(e) => setBrouillon({ reference: e.target.value })}
          className="w-56"
        />
      </div>

      <div className="ml-auto flex gap-2">
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <Button className="cursor-pointer" onClick={handleChercher}>
            <Search className="size-4" />
            Chercher
          </Button>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={handleReinitialiser}
          >
            <ListX className="size-4" />
            Supprimer les filtres
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
