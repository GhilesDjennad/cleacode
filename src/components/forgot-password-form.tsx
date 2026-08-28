"use client";

import { useState } from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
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
import { Mail, Send } from "lucide-react";
import Link from "next/link";

function traduireErreur(message: string): string {
  const traductions: Record<string, string> = {
    "User not found": "Aucun compte associé à cet email.",
    "email rate limit exceeded":
      "Trop de tentatives récentes. Veuillez patienter avant de réessayer.",
  };
  return traductions[message] ?? "Une erreur est survenue. Veuillez réessayer.";
}

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });
      if (error) throw error;
      setSuccess(true);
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
        <motion.div
          animate={{ rotate: [0, -8, 8, -8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2 }}
          className="flex size-14 items-center justify-center rounded-full bg-primary/10"
        >
          <Mail className="size-7 text-primary" />
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {success ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Vérifiez votre email</CardTitle>
              <CardDescription>
                Instructions de réinitialisation envoyées
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Si cet email correspond à un compte existant, vous recevrez un
                email de réinitialisation de mot de passe.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                Réinitialiser votre mot de passe
              </CardTitle>
              <CardDescription>
                Saisissez votre email et nous vous enverrons un lien pour
                réinitialiser votre mot de passe
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleForgotPassword}>
                <div className="flex flex-col gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  {error && <p className="text-sm text-destructive">{error}</p>}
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
                        <Send className="size-4" />
                      )}
                      Envoyer l&apos;email de réinitialisation
                    </Button>
                  </motion.div>
                </div>
                <div className="mt-4 text-center text-sm">
                  Vous avez déjà un compte ?{" "}
                  <Link
                    href="/admin/login"
                    className="underline underline-offset-4"
                  >
                    Connexion
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
