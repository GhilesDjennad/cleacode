import type { LucideIcon } from "lucide-react";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  valeur: string;
  sousTexte?: string;
  taille?: "normale" | "grande";
  className?: string;
};

export function StatCard({
  icon: Icon,
  label,
  valeur,
  sousTexte,
  taille = "normale",
  className,
}: StatCardProps) {
  const grande = taille === "grande";

  return (
    <Card
      className={cn(
        "@container/card from-primary/5 to-card bg-gradient-to-t shadow-xs",
        className,
      )}
    >
      <CardHeader>
        <CardDescription className={grande ? "text-sm" : undefined}>
          {label}
        </CardDescription>
        <CardTitle
          className={cn(
            "font-semibold tabular-nums",
            grande
              ? "text-3xl @[250px]/card:text-4xl"
              : "text-2xl @[250px]/card:text-3xl",
          )}
        >
          {valeur}
        </CardTitle>
        <CardAction>
          <div
            className={cn(
              "flex items-center justify-center rounded-full bg-primary/10",
              grande ? "size-10" : "size-8",
            )}
          >
            <Icon
              className={cn("text-primary", grande ? "size-5" : "size-4")}
            />
          </div>
        </CardAction>
      </CardHeader>
      {sousTexte && (
        <CardFooter className="text-sm text-muted-foreground">
          {sousTexte}
        </CardFooter>
      )}
    </Card>
  );
}
