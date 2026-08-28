"use client";

import { motion } from "motion/react";
import {
  DoorOpen,
  Warehouse,
  ParkingCircle,
  Blinds,
  Nfc,
  Settings2,
} from "lucide-react";

type Automatisme = {
  label: string;
  icon: typeof DoorOpen;
};

const automatismes: Automatisme[] = [
  { label: "Portails", icon: DoorOpen },
  { label: "Portes de garage", icon: Warehouse },
  { label: "Barrières de parking", icon: ParkingCircle },
  { label: "Volets roulants", icon: Blinds },
  { label: "Badges d'accès", icon: Nfc },
  { label: "Autres automatismes", icon: Settings2 },
];

const itemVariants = {
  rest: { y: 0 },
  hover: { y: -2 },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -12, scale: 1.15 },
};

export function TypesTelecommandes() {
  return (
    <section className="bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Tous types d&apos;automatismes et de badges
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Quel que soit votre équipement, on sait s&apos;en occuper.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {automatismes.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial="rest"
                whileHover="hover"
                variants={itemVariants}
                transition={{ duration: 0.2 }}
                className="inline-flex items-center gap-2 rounded-full border bg-background px-5 py-2.5 text-sm font-medium"
              >
                <motion.span variants={iconVariants} className="inline-flex">
                  <Icon className="size-4 text-primary" />
                </motion.span>
                {item.label}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
