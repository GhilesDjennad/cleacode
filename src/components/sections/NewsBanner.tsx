import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function NewsBanner() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
      <Alert className="border-l-4 border-l-primary">
        <Info className="size-4" />
        <AlertTitle>
          Vous avez perdu toutes vos clés de voiture ou 2 roues ?
        </AlertTitle>
        <AlertDescription>
          Nous avons la solution. N&apos;hésitez pas à nous contacter.
        </AlertDescription>
      </Alert>
    </div>
  );
}
