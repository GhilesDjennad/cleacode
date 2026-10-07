"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { useVisibleAuScroll } from "@/hooks/useVisibleAuScroll";
import { cn } from "@/lib/utils";

type Reason = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const reasons: Reason[] = [
  {
    icon: Award,
    title: "Savoir-faire",
    description:
      "Plus de X ans d'expérience dans la reproduction de clés et la serrurerie.",
  },
  {
    icon: ShieldCheck,
    title: "Sécurité reconnue",
    description:
      "Agréé par les principales compagnies d'assurance, matériel professionnel reconnu.",
  },
  {
    icon: Users,
    title: "Transparence",
    description:
      "Des devis clairs, sans engagement, pour particuliers comme professionnels.",
  },
];

function ReasonCard({ reason, index }: { reason: Reason; index: number }) {
  const { ref, visible } = useVisibleAuScroll<HTMLDivElement>(index * 150);
  const Icon = reason.icon;

  return (
    <Card
      ref={ref}
      className={cn(
        "group relative overflow-hidden border-transparent shadow-md transition-all duration-700 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl",
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
      )}
    >
      <span className="pointer-events-none absolute -right-2 -top-6 text-8xl font-black text-primary/5 transition-colors duration-300 group-hover:text-primary/10">
        {String(index + 1).padStart(2, "0")}
      </span>
      <CardHeader>
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 transition-colors duration-300 group-hover:bg-primary/15">
          <Icon className="size-6 text-primary transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
        </div>
        <CardTitle className="mt-3">{reason.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{reason.description}</p>
      </CardContent>
    </Card>
  );
}

export function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col items-center gap-3 text-center">
        <Badge variant="secondary" className="w-fit">
          Pourquoi Cleacode
        </Badge>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Pourquoi nous choisir
        </h2>
        <p className="max-w-xl text-muted-foreground">
          Un savoir-faire reconnu, des prestations fiables et une relation
          transparente avec chaque client.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {reasons.map((reason, index) => (
          <ReasonCard key={reason.title} reason={reason} index={index} />
        ))}
      </div>
    </section>
  );
}
