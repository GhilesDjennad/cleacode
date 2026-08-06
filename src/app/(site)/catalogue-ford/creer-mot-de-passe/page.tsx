"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { createClient } from "@/lib/supabase/client";

export default function CreerMotDePassePage() {
  const router = useRouter();
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function handleValider(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);

    if (motDePasse.length < 8) {
      setErreur("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (motDePasse !== confirmation) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: motDePasse,
      });

      if (error) {
        setErreur(
          "Impossible de créer votre mot de passe. Le lien a peut-être expiré, contactez-nous.",
        );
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
          <KeyRound className="size-7 text-primary" />
        </div>
        <Badge variant="secondary">Espace professionnel</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-center text-xl">
            Créez votre mot de passe
          </CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            Dernière étape avant d&apos;accéder au catalogue FORD
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleValider} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="motDePasse">Mot de passe</Label>
              <Input
                id="motDePasse"
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                8 caractères minimum
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirmation">Confirmer le mot de passe</Label>
              <Input
                id="confirmation"
                type="password"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                required
              />
            </div>
            {erreur && <p className="text-sm text-destructive">{erreur}</p>}
            <Button type="submit" className="w-full" disabled={chargement}>
              {chargement && <Spinner className="size-4" />}
              Valider et accéder au catalogue
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
