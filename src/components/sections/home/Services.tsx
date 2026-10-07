"use client";

import Link from "next/link";
import Image from "next/image";
import { services, type ServiceLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useVisibleAuScroll } from "@/hooks/useVisibleAuScroll";

function ServiceItem({
  service,
  index,
}: {
  service: ServiceLink;
  index: number;
}) {
  const { ref, visible } = useVisibleAuScroll<HTMLAnchorElement>(index * 150);
  const isReversed = index % 2 === 1;
  const Icon = service.icon;

  return (
    <div className="group relative">
      {/* Marqueur sur la timeline, desktop uniquement */}
      <span
        className={cn(
          "absolute left-1/2 top-1/2 z-10 hidden size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background transition-[transform,background-color] duration-500 group-hover:scale-125 group-hover:bg-primary md:block",
          visible ? "scale-100" : "scale-0",
        )}
      />

      <Link
        ref={ref}
        href={service.href}
        className={cn(
          "group grid items-center gap-0 overflow-hidden rounded-2xl border shadow-sm transition-all duration-700 hover:shadow-md md:grid-cols-2 md:items-stretch md:gap-12 md:overflow-visible md:border-0 md:shadow-none md:hover:shadow-none",
          isReversed && "md:[&>*:first-child]:order-2",
          visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
        )}
      >
        {/* Image */}
        <div className="relative aspect-video overflow-hidden md:rounded-2xl">
          <Image
            src={service.image}
            alt={service.label}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>

        {/* Texte */}
        <div className="relative flex flex-col justify-center gap-2 overflow-hidden rounded-xl border border-transparent p-4 transition-all duration-300 md:h-full md:justify-center md:gap-3 md:bg-transparent md:p-6 md:group-hover:-translate-y-2 md:group-hover:border-border md:group-hover:bg-card md:group-hover:shadow-xl">
          <Icon
            className="pointer-events-none absolute -right-4 -top-8 size-32 text-primary/5 transition-colors duration-300 group-hover:text-primary/10"
            strokeWidth={1.5}
          />
          <h3 className="text-xl font-bold transition-colors duration-300 group-hover:text-primary md:text-2xl">
            {service.label}
          </h3>
          <p className="text-sm text-muted-foreground md:text-base">
            {service.description}
          </p>
          <span className="mt-1 flex items-center gap-1 text-sm font-medium text-primary md:mt-2">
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
      <div className="mb-12 flex flex-col items-center gap-3 text-center">
        <Badge variant="secondary" className="w-fit">
          Nos services
        </Badge>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Un savoir-faire pour chaque clé
        </h2>
        <p className="max-w-xl text-muted-foreground">
          Du décodage à la télécommande, découvrez toute l&apos;étendue de nos
          prestations de reproduction et de serrurerie.
        </p>
      </div>
      <div className="relative flex flex-col gap-6 md:gap-16">
        {/* Ligne verticale, desktop uniquement */}
        <div className="absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-border md:block" />

        {services.map((service, index) => (
          <ServiceItem key={service.href} service={service} index={index} />
        ))}
      </div>
    </section>
  );
}
