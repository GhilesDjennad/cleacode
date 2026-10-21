import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogoAuth } from "@/components/auth/LogoAuth";
import { CircleAlert } from "lucide-react";

// Messages choisis par nous. Le texte reçu dans l'URL n'est JAMAIS affiché :
// il sert uniquement de clé pour retrouver l'un de ces messages.
const MESSAGES: Record<string, string> = {
  otp_expired:
    "Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.",
  lien_incomplet: "Ce lien est incomplet ou invalide.",
};

const MESSAGE_PAR_DEFAUT =
  "Une erreur est survenue. Si le problème persiste, contactez-nous.";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const params = await searchParams;
  const code = typeof params?.error === "string" ? params.error : "";

  // Object.hasOwn : sans ce test, « ?error=constructor » renverrait une fonction du langage.
  const message = Object.hasOwn(MESSAGES, code)
    ? MESSAGES[code]
    : MESSAGE_PAR_DEFAUT;

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <LogoAuth />
          <Card>
            <CardHeader>
              <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <CircleAlert className="size-6" aria-hidden="true" />
              </div>
              <CardTitle className="text-2xl">
                Une erreur est survenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground">{message}</p>{" "}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
