"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { estAdmin } from "@/lib/admin/estAdmin";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Eye, EyeOff, Save } from "lucide-react";
import { LogoAuth } from "@/components/auth/LogoAuth";
import { MessageErreur } from "@/components/commun/MessageErreur";

const LONGUEUR_MINIMALE = 8;

function traduireErreur(message: string): string {
  // Supabase annonce sa longueur minimale dans le message : on la reprend telle quelle.
  const longueur = message.match(/at least (\d+) characters/i);
  if (longueur) {
    return `Le mot de passe doit contenir au moins ${longueur[1]} caractères.`;
  }
  const traductions: Record<string, string> = {
    "New password should be different from the old password.":
      "Le nouveau mot de passe doit être différent de l'ancien.",
    "Auth session missing!":
      "Ce lien a expiré ou n'est plus valide. Demandez-en un nouveau.",
  };
  return traductions[message] ?? "Une erreur est survenue. Veuillez réessayer.";
}

export function UpdatePasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [password, setPassword] = useState("");
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < LONGUEUR_MINIMALE) {
      setError(
        `Le mot de passe doit contenir au moins ${LONGUEUR_MINIMALE} caractères.`,
      );
      return;
    }

    const supabase = createClient();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      // L'admin retourne au tableau de bord, un client pro à l'accueil.
      router.push(estAdmin(data.user?.app_metadata) ? "/admin" : "/");
      router.refresh();
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? traduireErreur(error.message)
          : "Une erreur est survenue.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-3"
      >
        <LogoAuth />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              Réinitialiser votre mot de passe
            </CardTitle>
            <CardDescription>
              Veuillez saisir votre nouveau mot de passe ci-dessous.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdatePassword}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="password">Nouveau mot de passe</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={motDePasseVisible ? "text" : "password"}
                      placeholder="Nouveau mot de passe"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {LONGUEUR_MINIMALE} caractères minimum
                  </p>
                </div>
                <MessageErreur message={error} />
                <motion.div
                  whileHover={!isLoading ? { scale: 1.02 } : undefined}
                  whileTap={!isLoading ? { scale: 0.98 } : undefined}
                >
                  <Button
                    type="submit"
                    className="w-full cursor-pointer"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Spinner className="size-4" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    Enregistrer le nouveau mot de passe
                  </Button>
                </motion.div>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
