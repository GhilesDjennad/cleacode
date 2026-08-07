"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { resoudreEmailClient } from "@/lib/clients/actions";
import { createClient } from "@/lib/supabase/client";

function LoginFordContenu() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const erreurAcces = searchParams.get("erreur") === "acces_refuse";

  const [numeroClient, setNumeroClient] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function handleConnexion(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setChargement(true);

    try {
      const resultat = await resoudreEmailClient(numeroClient);

      if (!resultat.success) {
        setErreur("Numéro client ou mot de passe incorrect.");
        return;
      }

      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: resultat.email,
        password: motDePasse,
      });

      if (error) {
        setErreur("Numéro client ou mot de passe incorrect.");
        return;
      }

      router.push("/catalogue-ford");
      router.refresh();
    } finally {
      setChargement(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary/10">
          <Car className="size-7 text-primary" />
        </div>
        <Badge variant="secondary">Espace professionnel</Badge>
      </div>

      {erreurAcces && (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Vous devez être client FORD pour accéder à ce catalogue.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-center text-xl">Catalogue FORD</CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            Connectez-vous avec votre numéro client
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleConnexion} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="numeroClient">Numéro client</Label>
              <Input
                id="numeroClient"
                value={numeroClient}
                onChange={(e) => setNumeroClient(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="motDePasse">Mot de passe</Label>
              <Input
                id="motDePasse"
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                required
              />
            </div>
            {erreur && <p className="text-sm text-destructive">{erreur}</p>}
            <Button type="submit" className="w-full" disabled={chargement}>
              {chargement && <Spinner className="size-4" />}
              Se connecter
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Vous n&apos;avez pas encore de compte ? Contactez-nous pour obtenir
        votre accès professionnel.
      </p>
    </main>
  );
}

export default function LoginFordPage() {
  return (
    <Suspense fallback={null}>
      <LoginFordContenu />
    </Suspense>
  );
}
