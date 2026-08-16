"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const OPTIONS = [
  { value: "semaine", label: "Cette semaine" },
  { value: "mois", label: "Ce mois" },
  { value: "annee", label: "Cette année" },
  { value: "tout", label: "Tout" },
  { value: "personnalisee", label: "Dates personnalisées" },
];

export function PeriodeSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const periode = searchParams.get("periode") ?? "mois";
  const debut = searchParams.get("debut") ?? "";
  const fin = searchParams.get("fin") ?? "";

  function mettreAJour(cles: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [cle, valeur] of Object.entries(cles)) {
      if (valeur) {
        params.set(cle, valeur);
      } else {
        params.delete(cle);
      }
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Période</Label>
        <Select
          value={periode}
          onValueChange={(v) => mettreAJour({ periode: v ?? "mois" })}
        >
          <SelectTrigger className="w-full cursor-pointer sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {periode === "personnalisee" && (
        <>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Du</Label>
            <Input
              type="date"
              value={debut}
              onChange={(e) => mettreAJour({ debut: e.target.value })}
              className="w-full cursor-pointer sm:w-40"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Au</Label>
            <Input
              type="date"
              value={fin}
              onChange={(e) => mettreAJour({ fin: e.target.value })}
              className="w-full cursor-pointer sm:w-40"
            />
          </div>
        </>
      )}
    </div>
  );
}
