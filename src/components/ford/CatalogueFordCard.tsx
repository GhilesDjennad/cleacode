import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Car } from "lucide-react";
import type { CleFord } from "@/lib/types/cle-ford";

type CatalogueFordCardProps = {
  cleFord: CleFord;
};

export function CatalogueFordCard({ cleFord }: CatalogueFordCardProps) {
  return (
    <Link href={`/catalogue-ford/${cleFord.id}`}>
      <Card className="group flex h-full flex-col overflow-hidden py-0 transition-shadow hover:shadow-lg">
        <div className="relative aspect-4/3 overflow-hidden bg-muted">
          {cleFord.image &&
          (cleFord.image.startsWith("/") ||
            cleFord.image.startsWith("http")) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cleFord.image}
              alt={cleFord.referenceCleacode}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Car className="size-14 text-muted-foreground/40" />
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-1 p-3">
          <h3 className="text-sm font-semibold leading-tight">
            {cleFord.referenceCleacode}
          </h3>
          <p className="line-clamp-2 text-xs text-muted-foreground">
            Réf. Ford : {cleFord.referencesFord.join(", ")}
          </p>
          <span className="mt-auto pt-2 text-lg font-bold text-primary">
            {cleFord.prix} €
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
