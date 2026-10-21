"use client";

import { useEffect, useState } from "react";
import { Car, IdCard, KeyRound, Info } from "lucide-react";
import { motion } from "motion/react";

function calculerStatutOuverture() {
  const maintenant = new Date();
  const jour = maintenant.getDay(); // 0 = dimanche, 1 = lundi, ...
  const heure = maintenant.getHours();
  const estJourOuvre = jour >= 1 && jour <= 5;
  const estHeureOuverte = heure >= 8 && heure < 18;
  return estJourOuvre && estHeureOuverte;
}

const elementsAApporter = [
  { icon: Car, label: "Votre véhicule" },
  { icon: IdCard, label: "La carte grise" },
  { icon: KeyRound, label: "Toutes les clés du véhicule en état de marche" },
];

const cercleVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.1 },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -12, scale: 1.15 },
};

export function CommentObtenirClesAutoMoto() {
  const [ouvert, setOuvert] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de l'heure système au chargement, nécessaire pour synchroniser l'état React avec l'horloge du visiteur sans erreur d'hydratation SSR/client
    setOuvert(calculerStatutOuverture());
  }, []);

  return (
    <section
      id="comment-obtenir"
      className="bg-primary py-16 text-primary-foreground"
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-6"
        >
          <h2 className="text-2xl font-bold sm:text-3xl">
            Comment obtenir votre clé
          </h2>

          <p className="max-w-xl text-primary-foreground/90">
            Rendez-vous directement en boutique avec ces éléments pour un devis
            et une reproduction rapide.
          </p>

          {ouvert !== null && (
            <p className="w-fit rounded bg-black/25 px-2 py-1 text-xs font-semibold uppercase tracking-widest">
              <span className={ouvert ? "text-green-400" : "text-red-400"}>
                {ouvert ? "Ouvert" : "Fermé"}
              </span>
              <span className="text-primary-foreground/60">
                {" "}
                - Lun-Ven, 8h à 18h
              </span>
            </p>
          )}
        </motion.div>

        <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-start">
          {elementsAApporter.flatMap((item, index) => {
            const Icon = item.icon;
            const step = (
              <motion.div
                key={`etape-${item.label}`}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex flex-col items-center gap-3 sm:flex-1"
              >
                <motion.div
                  initial="rest"
                  whileHover="hover"
                  variants={cercleVariants}
                  transition={{ duration: 0.2 }}
                  className="flex size-14 items-center justify-center rounded-full bg-primary-foreground/10"
                >
                  <motion.span variants={iconVariants} className="inline-flex">
                    <Icon className="size-6" />
                  </motion.span>
                </motion.div>
                <p className="text-sm font-medium">{item.label}</p>
              </motion.div>
            );

            if (index === elementsAApporter.length - 1) return [step];

            const ligne = (
              <motion.div
                key={`ligne-${index}`}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 + 0.2 }}
                className="hidden h-px w-10 shrink-0 origin-left bg-primary-foreground/20 sm:mt-7 sm:block"
              />
            );

            return [step, ligne];
          })}
        </div>

        {/* Info technique, secondaire */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="mt-4 flex items-start gap-3 rounded-lg bg-primary-foreground/10 p-4 text-left"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
            <Info className="size-4 text-primary-foreground/70" />
          </div>
          <p className="text-xs text-primary-foreground/70">
            Les véhicules modernes utilisent des clés équipées de puces
            électroniques anti-démarrage. Cleacode dispose du matériel et de
            l&apos;expertise nécessaires pour reproduire et programmer ces clés,
            y compris sur les modèles les plus récents.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
