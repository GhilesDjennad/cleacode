import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { KeyRound } from "lucide-react";

export function CtaClesBrevetees() {
  return (
    <Card className="h-full border-0 bg-primary text-primary-foreground">
      <CardContent className="flex h-full flex-col items-center justify-center gap-4 py-8 text-center">
        <KeyRound className="size-10" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Besoin de dupliquer une clé brevetée ?
        </h2>
        <p className="max-w-sm text-primary-foreground/90">
          Contactez-nous avec votre dossier complet pour une prise en charge
          rapide.
        </p>
        <Button
          render={<Link href="/cles-brevetees/catalogue" />}
          variant="secondary"
          size="lg"
        >
          Passer une commande
        </Button>
      </CardContent>
    </Card>
  );
}
