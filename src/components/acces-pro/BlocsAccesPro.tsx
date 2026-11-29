import type { ReactNode, Ref } from "react";
import { CircleAlert } from "lucide-react";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

// Briques communes aux pages de l'espace pro : connexion, mot de passe
// oublié, création du mot de passe.

export const classesTitre =
  "text-2xl font-bold tracking-tight text-balance outline-none sm:text-3xl";

export const classesIntro = "mt-2 text-pretty text-muted-foreground";

export const classesChamp =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base transition-[border-color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

// Quand le navigateur fait défiler jusqu'à un élément, il le garde sous
// l'en-tête collant.
export const sousEnTete =
  "scroll-mt-[calc(var(--hauteur-collant,7rem)+1.5rem)]";

// Valeur d'aria-describedby : seulement les identifiants présents
export function decrirePar(...ids: (string | false | undefined)[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}

// Page d'une seule tâche : une carte blanche centrée sous l'en-tête du site,
// et sur mobile une bande d'un bord à l'autre.
export function CadreAccesPro({ children }: { children: ReactNode }) {
  return (
    <main
      id="contenu"
      className="mx-auto w-full max-w-5xl px-4 pt-6 pb-12 sm:px-6 md:pt-12 md:pb-20 lg:px-8"
    >
      <div className="-mx-4 border-y bg-card px-4 py-8 shadow-sm sm:mx-auto sm:max-w-lg sm:rounded-2xl sm:border sm:p-10">
        {children}
      </div>
    </main>
  );
}

// Message sous un champ, relié au champ par aria-describedby
export function MessageChamp({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;
  return (
    <p id={id} className="flex gap-1.5 text-sm text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

// Refus du serveur, vérification impossible… Le formulaire y met le focus :
// l'encadré est lu par les lecteurs d'écran et remonte au-dessus du clavier
// mobile.
export function EncadreErreur({
  ref,
  message,
}: {
  ref: Ref<HTMLDivElement>;
  message: string | null;
}) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={cn(
        "rounded-md outline-none empty:hidden focus-visible:ring-3 focus-visible:ring-destructive/30",
        sousEnTete,
      )}
    >
      {message && <MessageErreur message={message} />}
    </div>
  );
}

// Jamais grisé : un clic dit ce qui manque. Pendant l'envoi, il reste
// atteignable au clavier, mais le formulaire ignore un second clic.
export function BoutonEnvoi({
  occupe,
  children,
}: {
  occupe: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      size="lg"
      aria-disabled={occupe || undefined}
      className="h-11 w-full cursor-pointer gap-2 text-base aria-disabled:cursor-progress motion-safe:active:scale-[0.98]"
    >
      {occupe && <Spinner className="size-4" />}
      {children}
    </Button>
  );
}

// Pastille d'icône en tête d'un message d'état (e-mail envoyé, lien expiré…)
export function IconeEtat({
  neutre = false,
  children,
}: {
  neutre?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mb-5 flex size-12 items-center justify-center rounded-full [&_svg]:size-6",
        neutre
          ? "bg-muted text-muted-foreground"
          : "bg-primary/10 text-primary",
      )}
    >
      {children}
    </span>
  );
}

// Le téléphone de la boutique, en pied de carte, avec ses horaires
export function AideBoutique({ texte }: { texte: string }) {
  return (
    <div className="mt-8 flex flex-col items-start gap-3 border-t pt-6">
      <p className="text-sm text-pretty text-muted-foreground">
        {texte}{" "}
        <a
          href={`tel:${CONTACT_BOUTIQUE.telephone}`}
          className="rounded-sm font-medium whitespace-nowrap text-foreground tabular-nums underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {CONTACT_BOUTIQUE.telephoneAffiche}
        </a>
        .
      </p>
      <StatutOuverture variante="clair" />
    </div>
  );
}
