"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Briefcase, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { resoudreEmailClient } from "@/lib/clients/actions";
import { createClient } from "@/lib/supabase/client";

function LoginProContenu() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectVers = searchParams.get("redirect") || "/";

  const [numeroClient, setNumeroClient] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function handleConnexion(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setChargement(true);

    try {
      const resultat = await resoudreEmailClient(numeroClient);

      if (!resultat.success) {
        setErreur(
          resultat.raison === "suspendu"
            ? "Ce compte a été suspendu. Contactez-nous pour plus d'informations."
            : "Numéro client ou mot de passe incorrect.",
        );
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

      router.push(redirectVers);
      router.refresh();
    } finally {
      setChargement(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 flex flex-col items-center gap-3 text-center"
      >
        <motion.div
          whileHover={{ rotate: -12, scale: 1.15 }}
          transition={{ duration: 0.2 }}
          className="flex size-14 items-center justify-center rounded-full bg-primary/10"
        >
          <Briefcase className="size-7 text-primary" />
        </motion.div>
        <Badge variant="secondary">Espace professionnel</Badge>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Accès professionnel
            </CardTitle>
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
                <div className="relative">
                  <Input
                    id="motDePasse"
                    type={motDePasseVisible ? "text" : "password"}
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setMotDePasseVisible((v) => !v)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                    aria-label={
                      motDePasseVisible
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                  >
                    {motDePasseVisible ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>
              {erreur && <p className="text-sm text-destructive">{erreur}</p>}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  type="submit"
                  className="w-full cursor-pointer"
                  disabled={chargement}
                >
                  {chargement && <Spinner className="size-4" />}
                  Se connecter
                </Button>
              </motion.div>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Vous n&apos;avez pas encore de compte ? Contactez-nous pour obtenir
        votre accès professionnel.
      </p>
    </main>
  );
}

export default function LoginProPage() {
  return (
    <Suspense fallback={null}>
      <LoginProContenu />
    </Suspense>
  );
}
