"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { KeyRound } from "lucide-react";
import {
  getLigneDetails,
  getLigneId,
  getLigneImage,
  getLigneLibelle,
  getLignePrixUnitaire,
  getLigneSupplement,
  useCart,
} from "@/lib/catalogue/CartContext";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";

// Le panier, dans le bloc bleu : ce qui est commandé, le total, puis (children)
// le paiement. Sur ordinateur, il reste visible pendant la saisie.
export function RecapitulatifCommande({ children }: { children: ReactNode }) {
  const { lignes, total } = useCart();
  const nombre = lignes.reduce((somme, ligne) => somme + ligne.quantite, 0);

  return (
    <section
      aria-labelledby="titre-recapitulatif"
      className="-mx-4 bg-primary px-4 py-8 text-primary-foreground sm:mx-0 sm:rounded-2xl sm:p-8 lg:sticky lg:top-[calc(var(--hauteur-collant,7rem)+1.5rem)]"
    >
      <h2
        id="titre-recapitulatif"
        className="text-xl font-semibold tracking-tight"
      >
        Votre commande{" "}
        <span className="ml-1 text-base font-normal text-primary-foreground/75">
          {nombre} article{nombre > 1 ? "s" : ""}
        </span>
      </h2>

      <ul role="list" className="mt-4 divide-y divide-primary-foreground/15">
        {lignes.map((ligne) => {
          const urlImage = getUrlPhotoCleBrevetee(getLigneImage(ligne));
          const supplement = getLigneSupplement(ligne);
          return (
            <li key={getLigneId(ligne)} className="flex gap-3 py-4">
              {/* Photo décorative : le nom de la clé est juste à côté */}
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-white">
                {urlImage ? (
                  <Image
                    src={urlImage}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-contain p-1"
                  />
                ) : (
                  <KeyRound
                    aria-hidden="true"
                    className="absolute inset-0 m-auto size-6 text-primary/40"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="leading-snug font-medium text-pretty">
                  {getLigneLibelle(ligne)}
                </p>
                {getLigneDetails(ligne).map((detail) => (
                  <p
                    key={detail}
                    className="mt-0.5 text-sm break-words text-primary-foreground/75"
                  >
                    {detail}
                  </p>
                ))}
                <p className="mt-0.5 text-sm text-primary-foreground/75">
                  Quantité&nbsp;: {ligne.quantite}
                </p>
                {supplement > 0 && (
                  <p className="text-sm text-primary-foreground/75">
                    Supplément sans carte de propriété&nbsp;:{" "}
                    {formaterPrix(supplement)}
                  </p>
                )}
              </div>
              <p className="shrink-0 font-semibold tabular-nums">
                {formaterPrix(getLignePrixUnitaire(ligne) * ligne.quantite)}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="flex items-baseline justify-between gap-4 border-t border-primary-foreground/15 pt-4">
        <p className="font-medium">Total</p>
        <p className="text-3xl font-bold tracking-tight tabular-nums">
          {formaterPrix(total)}
        </p>
      </div>

      {children}
    </section>
  );
}
