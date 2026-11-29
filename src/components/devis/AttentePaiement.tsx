"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";

// Stripe prévient le site en quelques secondes, en général : vérification
// toutes les 2,5 s pendant 30 s, puis toutes les 15 s pendant 5 minutes.
const RYTHME_RAPIDE_MS = 2_500;
const ESSAIS_RAPIDES = 12;
const RYTHME_LENT_MS = 15_000;
const ESSAIS_MAX = ESSAIS_RAPIDES + 20;

const soulignement =
  "rounded-sm font-medium whitespace-nowrap text-foreground tabular-nums underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Paiement fait chez Stripe, pas encore enregistré par le site. Chaque
// vérification relit la demande côté serveur (router.refresh) : dès que le
// statut passe à « payee », la page affiche la confirmation.
export function AttentePaiement() {
  const router = useRouter();
  const [essais, setEssais] = useState(0);
  const enRetard = essais >= ESSAIS_RAPIDES;

  useEffect(() => {
    if (essais >= ESSAIS_MAX) return;
    const minuteur = setTimeout(
      () => {
        router.refresh();
        setEssais((n) => n + 1);
      },
      enRetard ? RYTHME_LENT_MS : RYTHME_RAPIDE_MS,
    );
    return () => clearTimeout(minuteur);
  }, [essais, enRetard, router]);

  // Relance tout de suite, puis reprend le rythme rapide
  function verifierMaintenant() {
    router.refresh();
    setEssais(0);
  }

  return (
    <div className="mt-8">
      {/* Zone annoncée par les lecteurs d'écran quand son texte change */}
      <div role="status" className="rounded-xl border bg-card p-5 shadow-sm">
        {enRetard ? (
          <div className="flex gap-3">
            <Clock
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-warning"
            />
            <div className="text-pretty">
              <p className="font-semibold">
                La confirmation prend plus de temps que prévu.
              </p>
              <p className="mt-1 text-muted-foreground">
                Si vous avez payé, votre paiement n&apos;est pas perdu&nbsp;: il
                sera pris en compte dès que Stripe nous l&apos;aura confirmé, et
                nous vous écrirons quand votre clé sera prête. Ne payez pas une
                seconde fois&nbsp;: en cas de doute, appelez-nous au{" "}
                <a
                  href={`tel:${CONTACT_BOUTIQUE.telephone}`}
                  className={soulignement}
                >
                  {CONTACT_BOUTIQUE.telephoneAffiche}
                </a>
                .
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {/* Le texte suffit : la roue n'est pas lue (pas de zone
                annoncée dans la zone annoncée) */}
            <Spinner
              aria-hidden="true"
              className="size-5 shrink-0 text-primary"
            />
            <p className="text-pretty">
              <span className="font-semibold">Vérification en cours…</span>{" "}
              <span className="text-muted-foreground">
                Cette page se met à jour toute seule.
              </span>
            </p>
          </div>
        )}
      </div>

      {enRetard && (
        <Button
          variant="outline"
          size="lg"
          onClick={verifierMaintenant}
          className="mt-4 h-11 w-full cursor-pointer px-5 text-base sm:w-fit"
        >
          Vérifier à nouveau
        </Button>
      )}
    </div>
  );
}
