"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { services, type ServiceLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ArrowRight, KeyRound } from "lucide-react";

function useVisibleAuScroll<T extends HTMLElement>(delai = 0) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => {
            setTimeout(() => setVisible(true), delai);
          });
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delai]);

  return { ref, visible };
}

function ServiceItem({
  service,
  index,
}: {
  service: ServiceLink;
  index: number;
}) {
  const { ref, visible } = useVisibleAuScroll<HTMLAnchorElement>(index * 150);
  const isReversed = index % 2 === 1;

  return (
    <div className="relative">
      {/* Marqueur sur la timeline, desktop uniquement */}
      <span
        className={cn(
          "absolute left-1/2 top-1/2 z-10 hidden size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background transition-transform duration-500 md:block",
          visible ? "scale-100" : "scale-0",
        )}
      />

      <Link
        ref={ref}
        href={service.href}
        className={cn(
          "group grid items-center gap-8 transition-all duration-700 md:grid-cols-2 md:gap-12",
          isReversed && "md:[&>*:first-child]:order-2",
          visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
        )}
      >
        {/* Image */}
        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-primary/20 to-primary/5 transition-transform duration-300 group-hover:scale-[1.02]">
          <KeyRound className="size-16 text-primary/30" />
        </div>

        {/* Texte */}
        <div className="flex flex-col gap-3">
          <h3 className="text-2xl font-bold">{service.label}</h3>
          <p className="text-muted-foreground">{service.description}</p>
          <span className="mt-2 flex items-center gap-1 text-sm font-medium text-primary">
            En savoir plus
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </div>
  );
}

export function Services() {
  return (
    <section
      id="services"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <h2 className="mb-12 text-2xl font-bold sm:text-3xl">Nos services</h2>
      <div className="relative flex flex-col gap-16">
        {/* Ligne verticale, desktop uniquement */}
        <div className="absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-border md:block" />

        {services.map((service, index) => (
          <ServiceItem key={service.href} service={service} index={index} />
        ))}
      </div>
    </section>
  );
}
