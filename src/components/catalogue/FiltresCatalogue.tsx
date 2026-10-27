"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ListX } from "lucide-react";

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

  const [rechercheMarque, setRechercheMarque] = useState("");
  const [rechercheMarqueVisible, setRechercheMarqueVisible] = useState(false);
  const [rechercheMarqueSecondaire, setRechercheMarqueSecondaire] =
    useState("");
  const [
    rechercheMarqueSecondaireVisible,
    setRechercheMarqueSecondaireVisible,
  ] = useState(false);

  const marquesFiltrees = marquesDisponibles.filter((m) =>
    m.toLowerCase().includes(rechercheMarque.toLowerCase()),
  );
  const marquesSecondairesFiltrees = marquesSecondairesDisponibles.filter((m) =>
    m.toLowerCase().includes(rechercheMarqueSecondaire.toLowerCase()),
  );

  function selectionnerMarque(marque: string) {
    setBrouillon((p) => ({ ...p, marque }));
    setRechercheMarqueVisible(false);
    setRechercheMarque("");
  }

  function selectionnerMarqueSecondaire(marque: string) {
    setBrouillon((p) => ({ ...p, marqueSecondaire: marque }));
    setRechercheMarqueSecondaireVisible(false);
    setRechercheMarqueSecondaire("");
  }

  function handleChercher() {
    onChercher(brouillon);
  }

  function handleReinitialiser() {
    setBrouillon(filtresVides);
    setRechercheMarque("");
    setRechercheMarqueSecondaire("");
    onReinitialiser();
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end">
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
          className="w-full sm:w-40"
        />
      </div>

      <div className="relative flex flex-col gap-1.5">
        <label
          className="text-xs font-medium text-muted-foreground"
          htmlFor="marque"
        >
          Marque
        </label>
        <Input
          id="marque"
          className="w-full sm:w-45"
          placeholder="Rechercher une marque..."
          value={
            rechercheMarqueVisible
              ? rechercheMarque
              : brouillon.marque === ""
                ? "Toutes les marques"
                : brouillon.marque
          }
          onChange={(e) => setRechercheMarque(e.target.value)}
          onFocus={() => {
            setRechercheMarqueVisible(true);
            setRechercheMarque("");
          }}
          onBlur={() => setTimeout(() => setRechercheMarqueVisible(false), 150)}
        />
        {rechercheMarqueVisible && (
          <ul className="absolute top-full z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-md border bg-popover shadow-md sm:w-45">
            <li>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectionnerMarque("");
                }}
              >
                Toutes les marques
              </button>
            </li>
            {marquesFiltrees.map((m) => (
              <li key={m}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectionnerMarque(m);
                  }}
                >
                  {m}
                </button>
              </li>
            ))}
            {marquesFiltrees.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground">
                Aucune marque trouvée.
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="relative flex flex-col gap-1.5">
        <label
          className="text-xs font-medium text-muted-foreground"
          htmlFor="marque-secondaire"
        >
          Marque secondaire
        </label>
        <Input
          id="marque-secondaire"
          className="w-full sm:w-45"
          placeholder="Rechercher..."
          value={
            rechercheMarqueSecondaireVisible
              ? rechercheMarqueSecondaire
              : brouillon.marqueSecondaire === ""
                ? "Toutes"
                : brouillon.marqueSecondaire
          }
          onChange={(e) => setRechercheMarqueSecondaire(e.target.value)}
          onFocus={() => {
            setRechercheMarqueSecondaireVisible(true);
            setRechercheMarqueSecondaire("");
          }}
          onBlur={() =>
            setTimeout(() => setRechercheMarqueSecondaireVisible(false), 150)
          }
        />
        {rechercheMarqueSecondaireVisible && (
          <ul className="absolute top-full z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-md border bg-popover shadow-md sm:w-45">
            {" "}
            <li>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectionnerMarqueSecondaire("");
                }}
              >
                Toutes
              </button>
            </li>
            {marquesSecondairesFiltrees.map((m) => (
              <li key={m}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectionnerMarqueSecondaire(m);
                  }}
                >
                  {m}
                </button>
              </li>
            ))}
            {marquesSecondairesFiltrees.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground">
                Aucune marque trouvée.
              </li>
            )}
          </ul>
        )}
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
          className="w-full sm:w-40"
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
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="outline"
            className="w-full cursor-pointer sm:w-auto"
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
