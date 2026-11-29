import { Lock, Phone, ShieldOff } from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

type AccesRefuseProps = {
  raison: "non_connecte" | "mauvais_type";
  // La page où revenir une fois connecté
  redirectVers?: string;
  // Le catalogue concerné, en début de phrase : « Le catalogue FORD »
  nomCatalogue?: string;
};

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

// Jamais une impasse : se connecter, appeler la boutique, ou revenir au site
export function AccesRefuse({
  raison,
  redirectVers,
  nomCatalogue = "Ce catalogue",
}: AccesRefuseProps) {
  const connexion = raison === "non_connecte";
  const hrefConnexion = redirectVers
    ? `/acces-pro/login?redirect=${encodeURIComponent(redirectVers)}`
    : "/acces-pro/login";
  const Icone = connexion ? Lock : ShieldOff;
  const bouton = cn("h-11 px-5", pression);

  return (
    <main
      id="contenu"
      className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icone aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          {connexion ? "Connexion requise" : "Accès non autorisé"}
        </h1>
        <p className="mt-3 text-pretty text-muted-foreground">
          {connexion
            ? `${nomCatalogue} est réservé aux clients professionnels. Connectez-vous à votre espace pro pour le consulter.`
            : `${nomCatalogue} n'est pas ouvert à votre compte. Pour demander l'accès, appelez la boutique.`}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {connexion ? (
            <LienBouton href={hrefConnexion} size="lg" className={bouton}>
              Se connecter
            </LienBouton>
          ) : (
            <LienBouton
              href={`tel:${telephone}`}
              size="lg"
              className={cn(bouton, "gap-2 tabular-nums")}
            >
              <Phone aria-hidden="true" />
              Appeler le {telephoneAffiche}
            </LienBouton>
          )}
          <LienBouton href="/" variant="outline" size="lg" className={bouton}>
            Retour à l&apos;accueil
          </LienBouton>
        </div>

        {connexion && (
          <p className="mt-6 border-t pt-4 text-sm text-pretty text-muted-foreground">
            Pas encore de compte professionnel&nbsp;? Appelez-nous au{" "}
            <a
              href={`tel:${telephone}`}
              className="rounded-sm font-medium whitespace-nowrap text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {telephoneAffiche}
            </a>
            .
          </p>
        )}
      </div>
    </main>
  );
}
