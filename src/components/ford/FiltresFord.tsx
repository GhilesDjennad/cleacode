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
  const filtreActif = brouillon.reference !== "";

  function handleChercher() {
    onChercher(brouillon);
  }

  function handleReinitialiser() {
    setBrouillon(filtresVides);
    onReinitialiser();
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4 sm:flex-row sm:flex-wrap sm:items-end">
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
          className="w-full sm:w-56"
        />
      </div>

      <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
        >
          <Button
            className="w-full cursor-pointer sm:w-auto"
            onClick={handleChercher}
          >
            <Search className="size-4" />
            Chercher
          </Button>
        </motion.div>
        <motion.div
          whileHover={filtreActif ? { scale: 1.03 } : undefined}
          whileTap={filtreActif ? { scale: 0.97 } : undefined}
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="outline"
            className="w-full cursor-pointer disabled:cursor-not-allowed sm:w-auto"
            onClick={handleReinitialiser}
            disabled={!filtreActif}
          >
            <ListX className="size-4" />
            Supprimer les filtres
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
