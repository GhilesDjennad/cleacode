"use client";

import { useLinkStatus } from "next/link";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// À placer dans un <Link>, si la page demandée tarde à arriver. Il apparaît en
// fondu après 150 ms : rien ne clignote quand tout va vite.
export function IndicateurOuverture({ className }: { className?: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <LoaderCircle
      aria-hidden="true"
      className={cn(
        "transition-opacity delay-150 duration-150 motion-safe:animate-spin starting:opacity-0",
        className,
      )}
    />
  );
}
