import type { Metadata } from "next";
import { DemandeAccesPro } from "@/components/acces-pro/DemandeAccesPro";
import { FormulaireConnexionPro } from "@/components/acces-pro/FormulaireConnexionPro";

export const metadata: Metadata = {
  title: "Connexion à l'espace pro",
  description:
    "Connectez-vous à votre espace professionnel Cleacode avec votre numéro client.",
};

// Page statique, envoyée toute construite : l'adresse de retour (?redirect=)
// n'est lue qu'au moment de la connexion, dans le navigateur. Lue avec
// useSearchParams, elle aurait fait attendre le JavaScript à tout le formulaire.
export default function ConnexionProPage() {
  return (
    <main
      id="contenu"
      className="mx-auto w-full max-w-5xl px-4 pt-6 pb-12 sm:px-6 md:pt-12 md:pb-20 lg:px-8"
    >
      {/* Mobile : deux bandes d'un bord à l'autre. Dès sm : une carte, coupée
          en deux colonnes sur ordinateur. */}
      <div className="-mx-4 grid overflow-hidden border-y bg-card shadow-sm sm:mx-auto sm:max-w-xl sm:rounded-2xl sm:border lg:max-w-none lg:grid-cols-2">
        <section
          aria-labelledby="titre-connexion"
          className="px-4 py-8 sm:p-10"
        >
          <h1
            id="titre-connexion"
            className="text-2xl font-bold tracking-tight text-balance sm:text-3xl"
          >
            Connexion à l&apos;espace pro
          </h1>
          <p className="mt-2 text-pretty text-muted-foreground">
            Réservé aux clients professionnels. Particulier&nbsp;? Vous
            n&apos;avez pas besoin de compte pour commander.
          </p>
          <FormulaireConnexionPro />
        </section>

        <DemandeAccesPro />
      </div>
    </main>
  );
}
