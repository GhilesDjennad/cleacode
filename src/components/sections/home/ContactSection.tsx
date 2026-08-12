"use client";

import dynamic from "next/dynamic";
import { ContactInfo } from "./ContactInfo";
import { Separator } from "@/components/ui/separator";

const Map = dynamic(() => import("./Map").then((mod) => mod.Map), {
  ssr: false,
});

export function ContactSection() {
  return (
    <section
      id="contact"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">Nous contacter</h2>
      <div className="grid gap-6 md:grid-cols-[3fr_2fr] md:items-stretch">
        <div className="h-80 md:h-full">
          <Map />
        </div>
        <ContactInfo />
      </div>
    </section>
  );
}
