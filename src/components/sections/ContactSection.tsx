"use client";

import dynamic from "next/dynamic";
import { ContactForm } from "./ContactForm";
import { ContactInfo } from "./ContactInfo";

const Map = dynamic(() => import("./Map").then((mod) => mod.Map), {
  ssr: false,
});

export function ContactSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">Nous trouver</h2>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <div className="h-64">
            <Map />
          </div>
          <ContactInfo />
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
