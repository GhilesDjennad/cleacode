import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Nfc } from "lucide-react";
import type { Badge } from "@/lib/types/badge";

type BadgeCardProps = {
  badge: Badge;
};

export function BadgeCard({ badge }: BadgeCardProps) {
  return (
    <Link href={`/reproduction-telecommandes/catalogue-badges/${badge.id}`}>
      <Card className="group flex h-full flex-col overflow-hidden py-0 transition-shadow hover:shadow-lg">
        <div className="relative aspect-4/3 overflow-hidden bg-muted">
          {badge.image &&
          (badge.image.startsWith("/") || badge.image.startsWith("http")) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={badge.image}
              alt={badge.marque}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Nfc className="size-14 text-muted-foreground/40" />
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-1 p-3">
          <h3 className="text-sm font-semibold leading-tight">
            {badge.marque}
          </h3>
          <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
            {badge.frequence && <span>{badge.frequence}</span>}
            {badge.couleur && <span>{badge.couleur}</span>}
          </div>

          <span className="mt-auto pt-2 text-lg font-bold text-primary">
            {badge.prix} €
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
