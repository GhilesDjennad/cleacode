import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Radio } from "lucide-react";
import type { Telecommande } from "@/lib/types/telecommande";

type TelecommandeCardProps = {
  telecommande: Telecommande;
};

export function TelecommandeCard({ telecommande }: TelecommandeCardProps) {
  return (
    <Link href={`/reproduction-telecommandes/catalogue/${telecommande.id}`}>
      <Card className="group flex h-full flex-col overflow-hidden py-0 transition-shadow hover:shadow-lg">
        <div className="relative aspect-4/3 overflow-hidden bg-muted">
          {telecommande.image &&
          (telecommande.image.startsWith("/") ||
            telecommande.image.startsWith("http")) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={telecommande.image}
              alt={`${telecommande.marque} ${telecommande.original}`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Radio className="size-14 text-muted-foreground/40" />
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-1 p-3">
          <h3 className="text-sm font-semibold leading-tight">
            {telecommande.marque} {telecommande.original}
          </h3>
          <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
            {telecommande.frequenceMhz != null && (
              <span>{telecommande.frequenceMhz} MHz</span>
            )}
            {telecommande.nombreBoutons != null && (
              <span>{telecommande.nombreBoutons} boutons</span>
            )}
          </div>

          <span className="mt-auto pt-2 text-lg font-bold text-primary">
            {telecommande.prix} €
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
