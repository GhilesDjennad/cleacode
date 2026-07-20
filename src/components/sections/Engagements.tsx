import { Card, CardContent } from "@/components/ui/card";
import { Clock } from "lucide-react";

type Engagement = {
  highlight: string;
  description: string;
};

const engagements: Engagement[] = [
  {
    highlight: "72h",
    description: "Décodage de votre serrure, expédition sous 72h.",
  },
  {
    highlight: "Avant 15h",
    description: "Clé au numéro reçue avant 15h, expédiée le jour même.",
  },
  {
    highlight: "Avant 12h",
    description: "Décodage reçu avant 12h, expédié le jour même.",
  },
];

export function Engagements() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">Nos engagements</h2>
      <div className="grid gap-6 sm:grid-cols-3">
        {engagements.map((engagement) => (
          <Card key={engagement.highlight}>
            <CardContent className="flex flex-col items-center text-center">
              <Clock className="size-8 text-primary" />
              <p className="mt-3 text-3xl font-bold text-primary">
                {engagement.highlight}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {engagement.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
