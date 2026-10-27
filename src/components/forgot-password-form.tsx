"use client";

import { useState } from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { LogoAuth } from "@/components/auth/LogoAuth";
import { useCaptcha } from "@/components/commun/useCaptcha";
import { MessageErreur } from "@/components/commun/MessageErreur";


function traduireErreur(message: string): string {
  if (/captcha/i.test(message)) {
    return "La vérification anti-robot a échoué. Veuillez réessayer.";
  }
  const traductions: Record<string, string> = {
    "email rate limit exceeded":
      "Trop de tentatives récentes. Veuillez patienter avant de réessayer.",
  };
  return traductions[message] ?? "Une erreur est survenue. Veuillez réessayer.";
}

type ForgotPasswordFormProps = React.ComponentPropsWithoutRef<"div"> & {
  espace?: "admin" | "pro";
};

export function ForgotPasswordForm({
  className,
  espace = "admin",
  ...props
}: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const captcha = useCaptcha();

  const lienConnexion = espace === "pro" ? "/acces-pro/login" : "/admin/login";
  const description =
    espace === "pro"
      ? "Saisissez l'email de votre compte professionnel (celui de votre invitation) et nous vous enverrons un lien pour choisir un nouveau mot de passe"
      : "Saisissez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe";

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const jeton = captcha.jeton;
    if (!jeton) return;

    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
        captchaToken: jeton,
      });
      if (error) throw error;
      setSuccess(true);
    } catch (error: unknown) {
      // Le jeton vient d'être consommé : on en demande un nouveau.
      captcha.reinitialiser();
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
        {espace === "pro" && (
          <Badge variant="secondary">Espace professionnel</Badge>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {success ? (
          <Card>
            <CardHeader>
              <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Mail className="size-6" aria-hidden="true" />
              </div>
              <CardTitle className="text-2xl">Vérifiez votre email</CardTitle>
              <CardDescription>
                Instructions de réinitialisation envoyées
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground">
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
              <CardDescription>{description}</CardDescription>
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
                  {captcha.widget}
                  <MessageErreur message={error} />
                  <motion.div
                    whileHover={!isLoading ? { scale: 1.02 } : undefined}
                    whileTap={!isLoading ? { scale: 0.98 } : undefined}
                  >
                    <Button
                      type="submit"
                      className="w-full cursor-pointer"
                      disabled={isLoading || !captcha.jeton}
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
                    href={lienConnexion}
                    className="rounded-sm text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
