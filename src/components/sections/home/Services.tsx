import Link from "next/link";
import { services } from "@/lib/navigation";

export function Services() {
  return (
    <section id="services" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-12 text-2xl font-bold sm:text-3xl">Nos services</h2>
      <div className="flex flex-col gap-16">
        {services.map((service, index) => {
          const isReversed = index % 2 === 1;
          return (
            <Link
              key={service.href}
              href={service.href}
              className={`group grid items-center gap-8 md:grid-cols-2 md:gap-12 ${
                isReversed ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              {/* Image (placeholder) */}
              <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 transition-transform duration-300 group-hover:scale-[1.02]">
                {/* Remplacé plus tard par next/image */}
              </div>

              {/* Texte */}
              <div className="flex flex-col gap-3">
                <h3 className="text-2xl font-bold">{service.label}</h3>
                <p className="text-muted-foreground">{service.description}</p>
                <span className="mt-2 text-sm font-medium text-primary group-hover:underline">
                  En savoir plus →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

