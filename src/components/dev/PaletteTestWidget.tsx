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
      "--background": "oklch(0.99 0.008 145)",
      "--foreground": "oklch(0.20 0.04 145)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.20 0.04 145)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.20 0.04 145)",
      "--primary": "oklch(0.42 0.14 145)",
      "--primary-foreground": "oklch(1 0 0)",
      "--secondary": "oklch(0.95 0.02 145)",
      "--secondary-foreground": "oklch(0.25 0.06 145)",
      "--muted": "oklch(0.96 0.01 145)",
      "--muted-foreground": "oklch(0.45 0.03 145)",
      "--accent": "oklch(0.52 0.12 145)",
      "--accent-foreground": "oklch(1 0 0)",
      "--destructive": "oklch(0.55 0.20 25.33)",
      "--border": "oklch(0.90 0.02 145)",
      "--input": "oklch(0.90 0.02 145)",
      "--ring": "oklch(0.42 0.14 145)",
      "--chart-1": "oklch(0.42 0.14 145)",
      "--chart-2": "oklch(0.52 0.12 145)",
      "--chart-3": "oklch(0.62 0.10 145)",
      "--chart-4": "oklch(0.70 0.08 145)",
      "--chart-5": "oklch(0.35 0.09 145)",
      "--sidebar": "oklch(0.42 0.14 145)",
      "--sidebar-foreground": "oklch(1 0 0)",
      "--sidebar-primary": "oklch(0.52 0.12 145)",
      "--sidebar-primary-foreground": "oklch(1 0 0)",
      "--sidebar-accent": "oklch(0.48 0.13 145)",
      "--sidebar-accent-foreground": "oklch(1 0 0)",
      "--sidebar-border": "oklch(0.38 0.12 145)",
      "--sidebar-ring": "oklch(1 0 0)",
    },
  },
  bleuNuit: {
    label: "SaaS & Tech Pro",
    vars: {
      "--background": "oklch(0.99 0.003 240)",
      "--foreground": "oklch(0.18 0.04 260)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.18 0.04 260)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.18 0.04 260)",
      "--primary": "oklch(0.45 0.20 260)",
      "--primary-foreground": "oklch(1 0 0)",
      "--secondary": "oklch(0.95 0.01 240)",
      "--secondary-foreground": "oklch(0.25 0.08 260)",
      "--muted": "oklch(0.96 0.008 240)",
      "--muted-foreground": "oklch(0.45 0.03 260)",
      "--accent": "oklch(0.60 0.18 200)",
      "--accent-foreground": "oklch(1 0 0)",
      "--destructive": "oklch(0.55 0.22 25)",
      "--border": "oklch(0.91 0.01 240)",
      "--input": "oklch(0.91 0.01 240)",
      "--ring": "oklch(0.45 0.20 260)",
      "--chart-1": "oklch(0.45 0.20 260)",
      "--chart-2": "oklch(0.60 0.18 200)",
      "--chart-3": "oklch(0.70 0.15 160)",
      "--chart-4": "oklch(0.65 0.15 80)",
      "--chart-5": "oklch(0.50 0.20 300)",
      "--sidebar": "oklch(0.20 0.05 260)",
      "--sidebar-foreground": "oklch(0.98 0 0)",
      "--sidebar-primary": "oklch(0.55 0.20 260)",
      "--sidebar-primary-foreground": "oklch(1 0 0)",
      "--sidebar-accent": "oklch(0.28 0.06 260)",
      "--sidebar-accent-foreground": "oklch(1 0 0)",
      "--sidebar-border": "oklch(0.28 0.05 260)",
      "--sidebar-ring": "oklch(0.55 0.20 260)",
    },
  },
  ambre: {
    label: "Ambre & Chaleureux",
    vars: {
      "--background": "oklch(0.99 0.006 80)",
      "--foreground": "oklch(0.22 0.05 60)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.22 0.05 60)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.22 0.05 60)",
      "--primary": "oklch(0.55 0.16 70)",
      "--primary-foreground": "oklch(1 0 0)",
      "--secondary": "oklch(0.95 0.02 80)",
      "--secondary-foreground": "oklch(0.35 0.08 70)",
      "--muted": "oklch(0.96 0.015 80)",
      "--muted-foreground": "oklch(0.50 0.04 70)",
      "--accent": "oklch(0.65 0.14 50)",
      "--accent-foreground": "oklch(1 0 0)",
      "--destructive": "oklch(0.55 0.20 25)",
      "--border": "oklch(0.91 0.015 80)",
      "--input": "oklch(0.91 0.015 80)",
      "--ring": "oklch(0.55 0.16 70)",
      "--chart-1": "oklch(0.55 0.16 70)",
      "--chart-2": "oklch(0.65 0.14 50)",
      "--chart-3": "oklch(0.75 0.12 85)",
      "--chart-4": "oklch(0.45 0.12 40)",
      "--chart-5": "oklch(0.60 0.15 30)",
      "--sidebar": "oklch(0.25 0.06 60)",
      "--sidebar-foreground": "oklch(0.98 0 0)",
      "--sidebar-primary": "oklch(0.65 0.16 70)",
      "--sidebar-primary-foreground": "oklch(1 0 0)",
      "--sidebar-accent": "oklch(0.32 0.07 60)",
      "--sidebar-accent-foreground": "oklch(1 0 0)",
      "--sidebar-border": "oklch(0.32 0.06 60)",
      "--sidebar-ring": "oklch(0.65 0.16 70)",
    },
  },
  slate: {
    label: "Slate & Corporate",
    vars: {
      "--background": "oklch(0.99 0.002 250)",
      "--foreground": "oklch(0.16 0.03 250)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.16 0.03 250)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.16 0.03 250)",
      "--primary": "oklch(0.35 0.08 250)",
      "--primary-foreground": "oklch(1 0 0)",
      "--secondary": "oklch(0.95 0.01 250)",
      "--secondary-foreground": "oklch(0.25 0.05 250)",
      "--muted": "oklch(0.96 0.005 250)",
      "--muted-foreground": "oklch(0.45 0.02 250)",
      "--accent": "oklch(0.50 0.12 250)",
      "--accent-foreground": "oklch(1 0 0)",
      "--destructive": "oklch(0.55 0.22 25)",
      "--border": "oklch(0.91 0.008 250)",
      "--input": "oklch(0.91 0.008 250)",
      "--ring": "oklch(0.35 0.08 250)",
      "--chart-1": "oklch(0.35 0.08 250)",
      "--chart-2": "oklch(0.50 0.12 250)",
      "--chart-3": "oklch(0.65 0.10 250)",
      "--chart-4": "oklch(0.75 0.06 250)",
      "--chart-5": "oklch(0.25 0.05 250)",
      "--sidebar": "oklch(0.20 0.04 250)",
      "--sidebar-foreground": "oklch(0.98 0 0)",
      "--sidebar-primary": "oklch(0.45 0.10 250)",
      "--sidebar-primary-foreground": "oklch(1 0 0)",
      "--sidebar-accent": "oklch(0.28 0.05 250)",
      "--sidebar-accent-foreground": "oklch(1 0 0)",
      "--sidebar-border": "oklch(0.28 0.04 250)",
      "--sidebar-ring": "oklch(0.45 0.10 250)",
    },
  },
  slate2: {
    label: "Slate & Corporate v2",
    vars: {
      "--background": "oklch(0.972 0.005 250)", // modifié
      "--foreground": "oklch(0.16 0.03 250)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.16 0.03 250)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.16 0.03 250)",
      "--primary": "oklch(0.35 0.08 250)",
      "--primary-foreground": "oklch(1 0 0)",
      "--secondary": "oklch(0.93 0.014 250)", // modifié
      "--secondary-foreground": "oklch(0.25 0.05 250)",
      "--muted": "oklch(0.955 0.007 250)", // modifié
      "--muted-foreground": "oklch(0.45 0.02 250)",
      "--accent": "oklch(0.94 0.025 250)", // modifié
      "--accent-foreground": "oklch(0.25 0.05 250)", // modifié
      "--destructive": "oklch(0.53 0.21 25)", // modifié
      "--border": "oklch(0.91 0.008 250)",
      "--input": "oklch(0.62 0.03 250)", // modifié
      "--ring": "oklch(0.48 0.15 255)", // modifié
      "--chart-1": "oklch(0.35 0.08 250)",
      "--chart-2": "oklch(0.50 0.12 250)",
      "--chart-3": "oklch(0.65 0.10 250)",
      "--chart-4": "oklch(0.75 0.06 250)",
      "--chart-5": "oklch(0.25 0.05 250)",
      "--sidebar": "oklch(0.20 0.04 250)",
      "--sidebar-foreground": "oklch(0.98 0 0)",
      "--sidebar-primary": "oklch(0.55 0.14 250)", // modifié
      "--sidebar-primary-foreground": "oklch(1 0 0)",
      "--sidebar-accent": "oklch(0.32 0.05 250)", // modifié
      "--sidebar-accent-foreground": "oklch(1 0 0)",
      "--sidebar-border": "oklch(0.28 0.04 250)",
      "--sidebar-ring": "oklch(0.68 0.12 250)", // modifié
    },
  },
} as const;

type PaletteKey = keyof typeof PALETTES | "defaut";

const LABELS: Record<PaletteKey, string> = {
  defaut: "Défaut",
  vert: "Artisan & Savoir-faire",
  bleuNuit: "SaaS & Tech Pro",
  ambre: "Ambre & Chaleureux",
  slate: "Slate & Corporate",
  slate2: "Slate & Corporate v2", // ← ligne ajoutée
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de localStorage au chargement pour restaurer la palette choisie précédemment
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
        <DropdownMenuContent align="end" side="top" className="min-w-56">
          {(
            [
              "defaut",
              "vert",
              "bleuNuit",
              "ambre",
              "slate",
              "slate2",
            ] as PaletteKey[]
          ).map((key) => (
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
