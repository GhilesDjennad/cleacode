"use client";

import { useMemo } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

type ChampMarqueProps = {
  id: string;
  label: string;
  placeholder: string;
  libelleToutes: string;
  marques: string[];
  valeur: string;
  onChange: (valeur: string) => void;
};

export function ChampMarque({
  id,
  label,
  placeholder,
  libelleToutes,
  marques,
  valeur,
  onChange,
}: ChampMarqueProps) {
  const options = useMemo(
    () => [libelleToutes, ...marques],
    [libelleToutes, marques],
  );

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground" htmlFor={id}>
        {label}
      </label>
      <Combobox
        items={options}
        value={valeur === "" ? libelleToutes : valeur}
        onValueChange={(choix) =>
          onChange(choix === null || choix === libelleToutes ? "" : choix)
        }
      >
        <ComboboxInput
          id={id}
          placeholder={placeholder}
          className="w-full sm:w-45"
          onFocus={(e) => e.currentTarget.select()}
        />
        <ComboboxContent>
          <ComboboxEmpty>Aucune marque trouvée.</ComboboxEmpty>
          <ComboboxList>
            {(marque: string) => (
              <ComboboxItem key={marque} value={marque}>
                {marque}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
