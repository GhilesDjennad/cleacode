import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, FileText, Download } from "lucide-react";

const documents = [
  "Une pièce d'identité",
  "Une attestation de domicile de moins de 3 mois",
  "Une attestation sur l'honneur complétée et signée",
  "Un bon de commande (pour les professionnels)",
];

export function PresentationEtDossierClesBrevetees() {
  return (
    <Card className="h-full">
      <CardContent className="flex flex-col gap-8 py-4 text-center">
        {/* Présentation */}
        <div>
          <h2 className="mb-4 text-2xl font-bold sm:text-3xl">
            Qu&apos;est-ce qu&apos;une clé brevetée ?
          </h2>
          <p className="text-muted-foreground">
            Une clé brevetée est une clé protégée, dont la reproduction est
            strictement encadrée. Pour la dupliquer, la présentation de votre
            carte de propriété est normalement exigée - une mesure de sécurité
            qui garantit que seul le propriétaire légitime peut faire reproduire
            sa clé, même en cas de perte du trousseau complet.
          </p>
        </div>

        <Separator />

        {/* Dossier alternatif */}
        <div className="text-left">
          <h3 className="mb-3 text-center text-lg font-semibold">
            Vous n&apos;avez pas votre carte de propriété ?
          </h3>
          <p className="mb-4 text-center text-sm text-muted-foreground">
            Un dossier alternatif peut être constitué avec les documents
            suivants :
          </p>
          <ul className="mx-auto flex w-fit flex-col gap-3">
            {documents.map((doc) => (
              <li key={doc} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        {/* Attestation */}
        <div className="flex items-start gap-4 text-left">
          <div className="flex aspect-3/4 w-20 shrink-0 items-center justify-center rounded-lg border bg-muted/30">
            <FileText className="size-8 text-muted-foreground/50" />
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">Attestation sur l&apos;honneur</h3>
            <p className="text-sm text-muted-foreground">
              Téléchargez le document, complétez-le et signez-le avant de nous
              le remettre.
            </p>
            <Button variant="outline" size="sm" className="self-start">
              <Download className="size-4" />
              Télécharger
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
