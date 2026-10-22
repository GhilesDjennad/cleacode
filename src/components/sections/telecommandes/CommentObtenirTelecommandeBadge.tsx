"use client";

import { useEffect, useState } from "react";
import { Radio, Nfc } from "lucide-react";
import { motion } from "motion/react";

function calculerStatutOuverture() {
  const maintenant = new Date();
  const jour = maintenant.getDay(); // 0 = dimanche, 1 = lundi, ...
  const heure = maintenant.getHours();
  const estJourOuvre = jour >= 1 && jour <= 5;
  const estHeureOuverte = heure >= 8 && heure < 18;
  return estJourOuvre && estHeureOuverte;
}

const itemVariants = {
  rest: { y: 0 },
  hover: { y: -3 },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -12, scale: 1.15 },
};

export function CommentObtenirTelecommandeBadge() {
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
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8"
      >
        <h2 className="text-2xl font-bold sm:text-3xl">
          Comment obtenir votre télécommande ou votre badge
        </h2>

        <p className="max-w-xl text-primary-foreground/90">
          Rendez-vous directement en boutique avec votre télécommande ou votre
          badge. Selon le modèle, nous vérifierons sur place si la reproduction
          est possible, avant de vous établir un devis.
        </p>

        {ouvert !== null && (
          <p className="w-fit rounded bg-black/25 px-2 py-1 text-xs font-semibold uppercase tracking-widest">
            {" "}
            <span className={ouvert ? "text-green-400" : "text-red-400"}>
              {ouvert ? "Ouvert" : "Fermé"}
            </span>
            <span className="text-primary-foreground/60">
              {" "}
              : Lun-Ven, 8h à 18h
            </span>
          </p>
        )}

        <div className="mt-2 flex gap-10">
          <motion.div
            initial="rest"
            whileHover="hover"
            variants={itemVariants}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center gap-2"
          >
            <motion.div
              variants={iconVariants}
              className="flex size-14 items-center justify-center rounded-full bg-primary-foreground/10"
            >
              <Radio className="size-6" />
            </motion.div>
            <span className="text-sm font-medium">Télécommandes</span>
          </motion.div>
          <motion.div
            initial="rest"
            whileHover="hover"
            variants={itemVariants}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center gap-2"
          >
            <motion.div
              variants={iconVariants}
              className="flex size-14 items-center justify-center rounded-full bg-primary-foreground/10"
            >
              <Nfc className="size-6" />
            </motion.div>
            <span className="text-sm font-medium">Badges d&apos;accès</span>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
