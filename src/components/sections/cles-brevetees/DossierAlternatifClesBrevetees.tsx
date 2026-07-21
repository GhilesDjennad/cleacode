import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, FileText, Download } from "lucide-react";

const documents = [
  "Une pièce d'identité",
  "Une attestation de domicile de moins de 3 mois",
  "Une attestation sur l'honneur complétée et signée",
  "Un bon de commande (pour les professionnels)",
];

export function DossierAlternatifClesBrevetees() {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
      <Card>
        <CardHeader>
          <CardTitle>Vous n&apos;avez pas votre carte de propriété ?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-8 md:grid-cols-[1fr_auto_1fr] md:items-center">
            {/* Colonne 1 — Dossier à constituer */}
            <div>
              <p className="mb-4 text-sm text-muted-foreground">
                Un dossier alternatif peut être constitué avec les documents
                suivants :
              </p>
              <ul className="flex flex-col gap-3">
                {documents.map((doc) => (
                  <li key={doc} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Séparateur vertical (desktop uniquement) */}
            <Separator
              orientation="vertical"
              className="hidden h-full md:block"
            />

            {/* Colonne 2 — Téléchargement de l'attestation */}
            <div>
              <h3 className="mb-3 font-semibold">
                Attestation sur l&apos;honneur
              </h3>
              <div className="flex items-center gap-4">
                {/* Placeholder de preview du document */}
                <div className="flex aspect-3/4 w-20 shrink-0 items-center justify-center rounded-lg border bg-muted/30">
                  <FileText className="size-8 text-muted-foreground/50" />
                </div>
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground">
                    Téléchargez le document, complétez-le et signez-le avant de
                    nous le remettre.
                  </p>
                  <Button variant="outline" size="sm" className="self-start">
                    <Download className="size-4" />
                    Télécharger
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
