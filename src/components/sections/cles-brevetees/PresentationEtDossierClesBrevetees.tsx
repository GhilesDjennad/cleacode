import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, ShieldCheck, FileText } from "lucide-react";

const documents = [
  "Une pièce d'identité",
  "Une attestation de domicile de moins de 3 mois",
  "Une attestation sur l'honneur complétée et signée",
];

export function PresentationEtDossierClesBrevetees() {
  return (
    <Card className="h-full">
      <CardContent className="flex flex-col gap-8 py-4 text-center">
        {/* Présentation */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
            <ShieldCheck className="size-6 text-primary" />
          </div>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Qu&apos;est-ce qu&apos;une clé brevetée ?
          </h2>
          <p className="text-muted-foreground">
            Une clé brevetée est une clé protégée, dont la reproduction est
            strictement encadrée. Pour la dupliquer, la présentation de votre
            carte de propriété est normalement exigée - une mesure de sécurité
            qui garantit que seul le propriétaire légitime peut faire reproduire
            sa clé.
          </p>
        </div>

        <Separator />

        {/* Dossier alternatif */}
        <div className="text-left">
          <div className="mb-3 flex flex-col items-center gap-2 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
              <FileText className="size-5 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">
              Vous n&apos;avez pas votre carte de propriété ?
            </h3>
          </div>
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
      </CardContent>
    </Card>
  );
}
