"use client";

import { useEffect, useState } from "react";
import { Palette, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PALETTES = {
  vert: {
    label: "Artisan & Savoir-faire",
    vars: {
      "--background": "oklch(0.97 0.02 95)",
      "--foreground": "oklch(0.22 0.04 145)",
      "--card": "oklch(0.98 0.015 95)",
      "--card-foreground": "oklch(0.22 0.04 145)",
      "--popover": "oklch(0.98 0.015 95)",
      "--popover-foreground": "oklch(0.22 0.04 145)",
      "--primary": "oklch(0.42 0.14 145)",
      "--primary-foreground": "oklch(1 0 0)",
      "--secondary": "oklch(0.88 0.06 85)",
      "--secondary-foreground": "oklch(0.30 0.08 60)",
      "--muted": "oklch(0.92 0.03 85)",
      "--muted-foreground": "oklch(0.42 0.05 90)",
      "--accent": "oklch(0.52 0.12 60)",
      "--accent-foreground": "oklch(1 0 0)",
      "--destructive": "oklch(0.55 0.20 25.33)",
      "--border": "oklch(0.82 0.04 85)",
      "--input": "oklch(0.82 0.04 85)",
      "--ring": "oklch(0.42 0.14 145)",
      "--chart-1": "oklch(0.42 0.14 145)",
      "--chart-2": "oklch(0.52 0.12 60)",
      "--chart-3": "oklch(0.62 0.10 100)",
      "--chart-4": "oklch(0.70 0.08 130)",
      "--chart-5": "oklch(0.35 0.09 60)",
      "--sidebar": "oklch(0.20 0.04 145)",
      "--sidebar-foreground": "oklch(0.95 0.01 90)",
      "--sidebar-primary": "oklch(0.60 0.14 145)",
      "--sidebar-primary-foreground": "oklch(1 0 0)",
      "--sidebar-accent": "oklch(0.28 0.05 145)",
      "--sidebar-accent-foreground": "oklch(0.95 0.01 90)",
      "--sidebar-border": "oklch(0.30 0.05 145)",
      "--sidebar-ring": "oklch(0.60 0.14 145)",
    },
  },
  rouge: {
    label: "Urgence & Service",
    vars: {
      "--background": "oklch(0.97 0.015 25.33)",
      "--foreground": "oklch(0.20 0.04 25.33)",
      "--card": "oklch(0.99 0.01 25.33)",
      "--card-foreground": "oklch(0.20 0.04 25.33)",
      "--popover": "oklch(0.99 0.01 25.33)",
      "--popover-foreground": "oklch(0.20 0.04 25.33)",
      "--primary": "#AA2D26",
      "--primary-foreground": "oklch(1 0 0)",
      "--secondary": "oklch(0.90 0.03 60)",
      "--secondary-foreground": "oklch(0.30 0.09 25.33)",
      "--muted": "oklch(0.92 0.025 40)",
      "--muted-foreground": "oklch(0.44 0.06 25.33)",
      "--accent": "oklch(0.68 0.13 75)",
      "--accent-foreground": "oklch(0.20 0.06 75)",
      "--destructive": "oklch(0.40 0.19 25.33)",
      "--border": "oklch(0.82 0.04 25.33)",
      "--input": "oklch(0.82 0.04 25.33)",
      "--ring": "#AA2D26",
      "--chart-1": "#AA2D26",
      "--chart-2": "oklch(0.68 0.13 75)",
      "--chart-3": "oklch(0.55 0.10 45)",
      "--chart-4": "oklch(0.40 0.15 20)",
      "--chart-5": "oklch(0.30 0.08 25.33)",
      "--sidebar": "oklch(0.18 0.03 25.33)",
      "--sidebar-foreground": "oklch(0.95 0.01 40)",
      "--sidebar-primary": "#AA2D26",
      "--sidebar-primary-foreground": "oklch(1 0 0)",
      "--sidebar-accent": "oklch(0.26 0.05 25.33)",
      "--sidebar-accent-foreground": "oklch(0.95 0.01 40)",
      "--sidebar-border": "oklch(0.28 0.05 25.33)",
      "--sidebar-ring": "#AA2D26",
    },
  },
} as const;

type PaletteKey = keyof typeof PALETTES | "defaut";

const LABELS: Record<PaletteKey, string> = {
  defaut: "Défaut",
  vert: "Artisan & Savoir-faire",
  rouge: "Urgence & Service",
};

function appliquerPalette(key: PaletteKey) {
  const root = document.documentElement;
  if (key === "defaut") {
    for (const palette of Object.values(PALETTES)) {
      for (const varName of Object.keys(palette.vars)) {
        root.style.removeProperty(varName);
      }
    }
    return;
  }
  for (const [varName, value] of Object.entries(PALETTES[key].vars)) {
    root.style.setProperty(varName, value);
  }
}

export function PaletteTestWidget() {
  const [actif, setActif] = useState<PaletteKey>("defaut");

  useEffect(() => {
    const sauvegarde = localStorage.getItem(
      "palette-test",
    ) as PaletteKey | null;
    if (sauvegarde) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de localStorage au chargement pour restaurer la palette choisie précédemment, nécessaire pour synchroniser l'état React avec cette source externe
      setActif(sauvegarde);
      appliquerPalette(sauvegarde);
    }
  }, []);

  function choisir(key: PaletteKey) {
    setActif(key);
    appliquerPalette(key);
    localStorage.setItem("palette-test", key);
  }

  return (
    <div className="fixed bottom-4 right-4 z-100">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              className="size-11 rounded-full bg-background shadow-lg"
            />
          }
        >
          <Palette className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top" className="min-w-52">
          {(["defaut", "vert", "rouge"] as PaletteKey[]).map((key) => (
            <DropdownMenuItem key={key} onClick={() => choisir(key)}>
              {LABELS[key]}
              {actif === key && <Check className="ml-auto size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
