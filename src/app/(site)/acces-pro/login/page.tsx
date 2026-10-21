"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { LogoAuth } from "@/components/auth/LogoAuth";
import { useCaptcha } from "@/components/auth/useCaptcha";
import { connecterClientPro } from "@/lib/clients/connexion";
import { destinationSure } from "@/lib/auth/redirection";
import Link from "next/link";

function LoginProContenu() {
  const searchParams = useSearchParams();
  const redirectVers = destinationSure(searchParams.get("redirect"));
  const captcha = useCaptcha();

  const [numeroClient, setNumeroClient] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function handleConnexion(e: React.FormEvent) {
    e.preventDefault();
    const jeton = captcha.jeton;
    if (!jeton) return;

    setErreur(null);
    setChargement(true);

    try {
      const resultat = await connecterClientPro(
        numeroClient,
        motDePasse,
        jeton,
      );

      if (resultat.success) {
        // Navigation complète (et non router.push) : la session a été créée côté serveur,
        // le client Supabase du navigateur (utilisé par le menu « Accès pro » du header)
        // n'en sait encore rien. Recharger la page lui fait relire les cookies.
        window.location.assign(redirectVers);
        return; // on garde le bouton en chargement pendant le changement de page
      }

      setErreur(resultat.message);
    } catch {
      setErreur("Une erreur est survenue. Veuillez réessayer.");
    }

    // Le jeton vient d'être consommé : on en demande un nouveau.
    captcha.reinitialiser();
    setChargement(false);
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 flex flex-col items-center gap-3 text-center"
      >
        <LogoAuth />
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
                <div className="flex items-center">
                  <Label htmlFor="motDePasse">Mot de passe</Label>
                  <Link
                    href="/acces-pro/mot-de-passe-oublie"
                    className="ml-auto inline-block rounded-sm text-sm text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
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
                    className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-3 text-muted-foreground hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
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
              {captcha.widget}
              {erreur && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-foreground"
                >
                  <CircleAlert
                    className="mt-0.5 size-4 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <p>{erreur}</p>
                </div>
              )}{" "}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  type="submit"
                  className="w-full cursor-pointer"
                  disabled={chargement || !captcha.jeton}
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
