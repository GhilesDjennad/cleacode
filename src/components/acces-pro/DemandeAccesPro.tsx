import { Mail } from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { AVANTAGES_PRO, HREF_DEMANDE_ACCES } from "@/lib/acces-pro/offrePro";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

// Sur le bleu, l'anneau de focus bleu du site disparaîtrait : anneau blanc,
// séparé du bouton par un liseré de la couleur du fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Lien dans le texte, sur le bleu : soulignement discret, contour blanc au
// clavier.
const lienSurBleu =
  "rounded-sm font-semibold text-primary-foreground underline decoration-primary-foreground/40 underline-offset-4 transition-colors hover:decoration-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";

// Même retour au survol et à l'appui que les autres boutons du site.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// Pour qui n'a pas encore de compte : ce que le compte apporte et comment le
// demander. Le téléphone, en bas, sert aussi aux clients déjà inscrits.
export function DemandeAccesPro() {
  return (
    <section
      aria-labelledby="titre-demande-acces"
      className="flex flex-col bg-primary px-4 py-8 text-primary-foreground sm:p-10"
    >
      <h2
        id="titre-demande-acces"
        className="text-xl font-semibold tracking-tight text-balance sm:text-2xl"
      >
        Pas encore de compte professionnel&nbsp;?
      </h2>
      <p className="mt-2 text-pretty text-primary-foreground/80">
        Un compte pro vous permet de commander en ligne aux conditions
        professionnelles&nbsp;:
      </p>

      <ul role="list" className="mt-6 space-y-4">
        {AVANTAGES_PRO.map(({ icone: Icone, titre, detail }) => (
          <li key={titre} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10"
            >
              <Icone className="size-5" />
            </span>
            <div>
              <p className="font-semibold">{titre}</p>
              <p className="text-pretty text-primary-foreground/75">{detail}</p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-pretty text-primary-foreground/80">
        Nous créons votre compte sur demande&nbsp;: vous recevez ensuite votre
        numéro client et une invitation par e-mail.
      </p>
      <LienBouton
        href={HREF_DEMANDE_ACCES}
        variant="secondary"
        size="lg"
        className={cn(
          "mt-6 mb-8 h-11 w-full px-5 has-data-[icon=inline-start]:pl-4.5 sm:w-fit md:text-base",
          focusSurBleu,
          pression,
        )}
      >
        <Mail aria-hidden="true" data-icon="inline-start" />
        Demander un accès par e-mail
      </LienBouton>

      {/* Calé en bas du bloc sur ordinateur, à hauteur du bas du formulaire */}
      <div className="flex flex-col gap-3 border-t border-primary-foreground/15 pt-6 lg:mt-auto">
        <p className="text-pretty text-primary-foreground/80">
          Une question sur votre compte&nbsp;? Appelez le{" "}
          <a
            href={`tel:${CONTACT_BOUTIQUE.telephone}`}
            className={cn("whitespace-nowrap tabular-nums", lienSurBleu)}
          >
            {CONTACT_BOUTIQUE.telephoneAffiche}
          </a>
        </p>
        <StatutOuverture />
      </div>
    </section>
  );
}
