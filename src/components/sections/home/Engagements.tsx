"use client";

import { Clock, Send, Zap, ShieldCheck, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useVisibleAuScroll } from "@/hooks/useVisibleAuScroll";
import { cn } from "@/lib/utils";

type Engagement = {
  icon: LucideIcon;
  highlight: string;
  description: string;
};

const engagements: Engagement[] = [
  {
    icon: Clock,
    highlight: "72h",
    description: "Décodage de votre serrure, avec expédition sous 72h.",
  },
  {
    icon: Send,
    highlight: "Avant 15h",
    description: "Clé au numéro reçue avant 15h, expédiée le jour même.",
  },
  {
    icon: Zap,
    highlight: "Avant 12h",
    description: "Décodage reçu avant 12h, expédié le jour même.",
  },
  {
    icon: ShieldCheck,
    highlight: "100%",
    description: "Paiement 100% sécurisé, en toute confiance.",
  },
];

function EngagementCard({
  engagement,
  index,
}: {
  engagement: Engagement;
  index: number;
}) {
  const { ref, visible } = useVisibleAuScroll<HTMLDivElement>(index * 150);
  const Icon = engagement.icon;

  return (
    <div
      ref={ref}
      className={cn(
        "group flex items-center gap-4 rounded-xl border bg-background p-4 shadow-sm transition-all duration-700 hover:bg-primary/5 sm:border-0 sm:bg-transparent sm:p-4 sm:shadow-none sm:hover:bg-primary/5 lg:flex-1",
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
      )}
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 transition-colors duration-300 group-hover:bg-primary/15">
        <Icon className="size-5 text-primary transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
      </div>
      <div className="flex flex-col">
        <p className="text-2xl font-bold leading-tight text-primary transition-transform duration-300 group-hover:scale-105 sm:text-3xl">
          {engagement.highlight}
        </p>
        <p className="text-sm text-muted-foreground">
          {engagement.description}
        </p>
      </div>
    </div>
  );
}

export function Engagements() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <Badge variant="secondary" className="w-fit">
            Nos engagements
          </Badge>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Des délais clairs, respectés
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Chez Cleacode, chaque étape a un délai précis, pour que vous sachiez
            toujours à quoi vous attendre.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:items-stretch lg:gap-0">
          {engagements.flatMap((engagement, index) => {
            const carte = (
              <EngagementCard
                key={`carte-${index}`}
                engagement={engagement}
                index={index}
              />
            );

            if (index === engagements.length - 1) return [carte];

            const separateur = (
              <Separator
                key={`separateur-${index}`}
                orientation="vertical"
                className="mx-2 hidden self-stretch lg:block"
              />
            );

            return [carte, separateur];
          })}
        </div>
      </div>
    </section>
  );
}
