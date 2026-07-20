import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Award, ShieldCheck, Users, type LucideIcon } from "lucide-react";

type Reason = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const reasons: Reason[] = [
  {
    icon: Zap,
    title: "Réactivité",
    description:
      "Décodage sous 72h, clé au numéro expédiée le jour même avant 15h.",
  },
  {
    icon: Award,
    title: "Savoir-faire",
    description:
      "Une équipe expérimentée, spécialisée dans la reproduction de clés depuis de nombreuses années.",
  },
  {
    icon: ShieldCheck,
    title: "Sécurité reconnue",
    description:
      "Nos serrures sont agréées par toutes les assurances, avec du matériel professionnel reconnu.",
  },
  {
    icon: Users,
    title: "Transparence",
    description:
      "Des devis clairs, sans engagement, pour particuliers comme professionnels.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">
        Pourquoi nous choisir
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map((reason) => {
          const Icon = reason.icon;
          return (
            <Card key={reason.title}>
              <CardHeader>
                <Icon className="size-8 text-primary" />
                <CardTitle className="mt-2">{reason.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {reason.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
