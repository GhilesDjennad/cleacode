"use client";

import { useVisibleAuScroll } from "@/hooks/useVisibleAuScroll";
import { cn } from "@/lib/utils";

type Engagement = {
  highlight: string;
  description: string;
};

const engagements: Engagement[] = [
  {
    highlight: "72h",
    description: "Décodage de votre serrure, avec expédition sous 72h.",
  },
  {
    highlight: "Avant 15h",
    description: "Clé au numéro reçue avant 15h, expédiée le jour même.",
  },
  {
    highlight: "Avant 12h",
    description: "Décodage reçu avant 12h, expédié le jour même.",
  },
  {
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

  return (
    <div
      ref={ref}
      className={cn(
        "group flex flex-col items-center gap-2 rounded-xl border bg-background px-4 py-5 text-center shadow-sm transition-all duration-700 hover:bg-primary/5 sm:border-0 sm:bg-transparent sm:px-6 sm:py-4 sm:shadow-none sm:hover:bg-primary/5",
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
      )}
    >
      <p className="text-3xl font-bold text-primary transition-transform duration-300 group-hover:scale-110 sm:text-4xl lg:text-5xl">
        {engagement.highlight}
      </p>
      <p className="max-w-40 text-sm text-muted-foreground sm:max-w-45">
        {engagement.description}
      </p>
    </div>
  );
}

export function Engagements() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-10 text-center text-2xl font-bold sm:text-3xl">
          Nos engagements
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-border">
          {engagements.map((engagement, index) => (
            <EngagementCard key={index} engagement={engagement} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
