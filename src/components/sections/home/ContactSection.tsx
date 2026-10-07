"use client";

import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { ContactInfo } from "./ContactInfo";

const Map = dynamic(() => import("./Map").then((mod) => mod.Map), {
  ssr: false,
});

export function ContactSection() {
  return (
    <section
      id="contact"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mb-10 flex flex-col items-center gap-3 text-center"
      >
        <Badge variant="secondary" className="w-fit">
          Contact
        </Badge>
        <h2 className="text-2xl font-bold sm:text-3xl">Nous contacter</h2>
        <p className="max-w-xl text-muted-foreground">
          Une question, un devis ou besoin d&apos;une intervention ?
          Retrouvez-nous à l&apos;atelier ou contactez-nous directement.
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-[3fr_2fr] md:items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="h-80 md:h-full"
        >
          <Map />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <ContactInfo />
        </motion.div>
      </div>
    </section>
  );
}
