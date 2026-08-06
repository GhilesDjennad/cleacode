"use client";

import { useState } from "react";
import { Radio, Nfc } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function CommentObtenirTelecommandeBadge() {
  const [tooltipHorairesOuvert, setTooltipHorairesOuvert] = useState(false);

  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Comment obtenir votre télécommande ou votre badge
        </h2>

        <p className="max-w-xl text-primary-foreground/90">
          Rendez-vous directement en boutique, aux{" "}
          <Tooltip
            open={tooltipHorairesOuvert}
            onOpenChange={setTooltipHorairesOuvert}
          >
            <TooltipTrigger
              render={
                <button
                  type="button"
                  className="underline decoration-dotted underline-offset-4"
                  onClick={() => setTooltipHorairesOuvert((o) => !o)}
                />
              }
            >
              horaires habituels d&apos;ouverture
            </TooltipTrigger>
            <TooltipContent>Du Lundi au Vendredi · 8h - 18h</TooltipContent>
          </Tooltip>
          , avec votre télécommande ou votre badge. Selon le modèle, nous
          vérifierons sur place si la reproduction est possible, avant de vous
          établir un devis.
        </p>

        <div className="mt-2 flex gap-10">
          <div className="flex flex-col items-center gap-2">
            <Radio className="size-8" />
            <span className="text-sm font-medium">Télécommandes</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Nfc className="size-8" />
            <span className="text-sm font-medium">Badges d&apos;accès</span>
          </div>
        </div>
      </div>
    </section>
  );
}
