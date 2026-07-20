import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { services } from "@/lib/navigation";

export function Services() {
  return (
    <section
      id="services"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">Nos services</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => {
          const Icon = service.icon;
          return (
            <Link key={service.href} href={service.href} className="group">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardContent className="flex flex-col items-center gap-3 text-center">
                  <Icon className="size-8 text-primary" />
                  <h3 className="font-semibold">{service.label}</h3>
                  <p className="text-sm text-muted-foreground">
                    {service.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
