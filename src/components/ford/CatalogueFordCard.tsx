import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car } from "lucide-react";
import type { CleFord } from "@/lib/types/cle-ford";
import { ImageAvecWatermark } from "@/components/catalogue/ImageAvecWatermark";

type CatalogueFordCardProps = {
  cleFord: CleFord;
};

const MAX_REFS_AFFICHEES = 4;

export function CatalogueFordCard({ cleFord }: CatalogueFordCardProps) {
  const refsAffichees = cleFord.referencesFord.slice(0, MAX_REFS_AFFICHEES);
  const refsRestantes = cleFord.referencesFord.length - refsAffichees.length;

  const aUneImage =
    cleFord.image &&
    (cleFord.image.startsWith("/") || cleFord.image.startsWith("http"));

  return (
    <Link href={`/catalogue-ford/${cleFord.id}`}>
      <Card className="group flex h-full flex-col overflow-hidden border-transparent py-0 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {aUneImage ? (
            <ImageAvecWatermark
              src={cleFord.image!}
              alt={cleFord.titre ?? cleFord.referenceCleacode}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center">
              <Car className="size-10 text-muted-foreground/40" />
              <p className="text-xs text-muted-foreground">
                Photo bientôt disponible
              </p>
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-2 p-3">
          <h3 className="text-sm font-semibold leading-tight">
            {cleFord.titre || "Clé Ford"}
          </h3>

          <div className="flex flex-wrap gap-1">
            {refsAffichees.map((ref) => (
              <Badge key={ref} variant="secondary" className="text-[10px]">
                {ref}
              </Badge>
            ))}
            {refsRestantes > 0 && (
              <Badge variant="outline" className="text-[10px]">
                +{refsRestantes}
              </Badge>
            )}
          </div>

          <span className="mt-auto pt-1 text-lg font-bold text-primary">
            {cleFord.prix} €
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
