import { Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

type EnConstructionProps = {
  titre?: string;
};

export function EnConstruction({ titre = "Cette page" }: EnConstructionProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      <Construction className="size-12 text-muted-foreground" />
      <h1 className="text-2xl font-bold">Bientôt disponible</h1>
      <p className="text-muted-foreground">
        {titre} est en cours de développement. Reviens bientôt, ou contacte-nous
        directement en attendant.
      </p>
      <Button render={<Link href="/#contact" />}>Nous contacter</Button>
    </div>
  );
}
