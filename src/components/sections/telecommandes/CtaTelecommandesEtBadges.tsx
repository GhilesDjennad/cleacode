"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Radio, Nfc } from "lucide-react";

const cartes = [
  {
    icon: Radio,
    titre: "Besoin d'une télécommande ?",
    texte:
      "Apportez-nous votre télécommande, nous nous chargeons de la reproduction.",
    bouton: "Commander une télécommande",
    lien: "/reproduction-telecommandes/catalogue",
  },
  {
    icon: Nfc,
    titre: "Besoin d'un badge d'accès ?",
    texte: "Apportez-nous votre badge, nous nous chargeons de la reproduction.",
    bouton: "Commander un badge",
    lien: "/reproduction-telecommandes/catalogue-badges",
  },
];

export function CtaTelecommandesEtBadges() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="grid gap-6 md:grid-cols-2">
        {cartes.map((carte) => {
          const Icon = carte.icon;
          return (
            <motion.div
              key={carte.titre}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="flex flex-col items-center gap-4 rounded-2xl bg-primary p-8 text-center text-primary-foreground shadow-md"
            >
              <motion.div
                whileHover={{ rotate: -8, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Icon className="size-10" />
              </motion.div>
              <h2 className="text-xl font-bold sm:text-2xl">{carte.titre}</h2>
              <p className="text-sm text-primary-foreground/90">
                {carte.texte}
              </p>
              <motion.div
                className="rounded-md"
                animate={{
                  boxShadow: [
                    "0 0 0 0 rgba(255,255,255,0.5)",
                    "0 0 0 12px rgba(255,255,255,0)",
                    "0 0 0 0 rgba(255,255,255,0)",
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              >
                <Button
                  render={<Link href={carte.lien} />}
                  variant="secondary"
                  size="lg"
                >
                  {carte.bouton}
                </Button>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
