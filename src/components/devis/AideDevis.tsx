import { Mail, Phone } from "lucide-react";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const soulignement =
  "rounded-sm font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Bas des pages du devis (suivi, paiement) : joindre la boutique, et savoir
// si elle est ouverte en ce moment.
export function AideDevis({ titre }: { titre: string }) {
  return (
    <section
      aria-labelledby="titre-aide"
      className="mt-12 max-w-2xl border-t pt-6"
    >
      <h2 id="titre-aide" className="font-semibold">
        {titre}
      </h2>
      <ul
        role="list"
        className="mt-2 flex flex-wrap items-center gap-x-6 text-sm"
      >
        <li>
          {/* py-3 : zone de clic de 44 px */}
          <a
            href={`tel:${CONTACT_BOUTIQUE.telephone}`}
            className={cn(
              "inline-flex items-center gap-2 py-3 whitespace-nowrap tabular-nums",
              soulignement,
            )}
          >
            <Phone
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
            {CONTACT_BOUTIQUE.telephoneAffiche}
          </a>
        </li>
        <li>
          <a
            href={`mailto:${CONTACT_BOUTIQUE.email}?subject=${encodeURIComponent("Ma demande de devis")}`}
            className={cn("inline-flex items-center gap-2 py-3", soulignement)}
          >
            <Mail aria-hidden="true" className="size-4 text-muted-foreground" />
            {CONTACT_BOUTIQUE.email}
          </a>
        </li>
      </ul>
      <div className="mt-1 min-h-7">
        <StatutOuverture variante="clair" />
      </div>
    </section>
  );
}
