"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";

type TypeCle = {
  label: string;
  description: string;
  image: string;
};

const typesCles: TypeCle[] = [
  {
    label: "Clés voiture classiques",
    description: "Reproduction de clés voiture standards, sans puce.",
    image: "/images/services/repro-cles-auto/car-keys.jpg",
  },
  {
    label: "Clés voiture à puce",
    description: "Reproduction de clés avec puce électronique anti-démarrage.",
    image: "/images/services/repro-cles-auto/cle-puce-auto.jpg",
  },
  {
    label: "Clés moto / scooter",
    description:
      "Reproduction de clés pour deux-roues, tous types de contacteurs.",
    image: "/images/services/repro-cles-auto/moto-keys.jpg",
  },
];

export function ServicesClesAutoMoto() {
  return (
    <section className="bg-card">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col items-center gap-2 text-center"
        >
          <Badge variant="secondary" className="w-fit">
            Nos prestations
          </Badge>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Ce qu&apos;on propose
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Quel que soit votre véhicule, on a la solution.
          </p>
        </motion.div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {typesCles.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="group relative flex h-56 items-end overflow-hidden rounded-2xl"
            >
              <Image
                src={item.image}
                alt={item.label}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-foreground/80 via-foreground/60 via-45% to-transparent" />
              <div className="relative z-10 flex flex-col gap-1 p-5 text-white">
                <h3 className="text-lg font-semibold">{item.label}</h3>
                <p className="text-sm text-white/85">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
