import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { KeyRound } from "lucide-react";
import type { CleBrevetee } from "@/lib/types/catalogue";

type KeyCardProps = {
  cle: CleBrevetee;
};

export function KeyCard({ cle }: KeyCardProps) {
  return (
    <Link href={`/cles-brevetees/catalogue/${cle.reference}`}>
      <Card className="group relative flex h-full flex-col overflow-hidden border-transparent py-0 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
        {" "}
        <div className="absolute right-2 top-2 z-10 rounded bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
          {cle.reference}
        </div>
        <div className="relative aspect-4/3 overflow-hidden bg-muted">
          {cle.image &&
          (cle.image.startsWith("/") || cle.image.startsWith("http")) ? (
            <Image
              src={cle.image}
              alt={`${cle.marquePrincipale} ${cle.modele}`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <KeyRound className="size-14 text-muted-foreground/40" />
            </div>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col gap-1 p-3">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h3 className="text-sm font-semibold leading-tight">
              {cle.marquePrincipale} {cle.modele}
            </h3>
            {cle.marqueAlternative && (
              <span className="text-xs text-muted-foreground">
                {cle.marqueAlternative}
              </span>
            )}
          </div>

          <span className="mt-auto pt-2 text-lg font-bold text-primary">
            {cle.prix} €
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
