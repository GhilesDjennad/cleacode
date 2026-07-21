"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { Star } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";

type Testimonial = {
  name: string;
  text: string;
  rating: number;
};

const testimonials: Testimonial[] = [
  {
    name: "Marie D.",
    text: "J'avais perdu mes clés de voiture, ils ont trouvé une solution rapidement. Très professionnel !",
    rating: 5,
  },
  {
    name: "Thomas L.",
    text: "Serrure remplacée en urgence après une tentative d'effraction, intervention rapide et efficace.",
    rating: 5,
  },
  {
    name: "Sophie M.",
    text: "Reproduction de clé brevetée sans souci, démarche claire expliquée du début à la fin.",
    rating: 4,
  },
  {
    name: "Karim B.",
    text: "Télécommande de portail reproduite en quelques minutes, je recommande.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">
        Ce que disent nos clients
      </h2>
      <Carousel
        opts={{ align: "start", loop: true }}
        plugins={[
          Autoplay({
            delay: 4000,
            stopOnInteraction: true,
          }),
        ]}
      >
        <CarouselContent>
          {testimonials.map((testimonial) => (
            <CarouselItem
              key={testimonial.name}
              className="sm:basis-1/2 lg:basis-1/3"
            >
              <div className="h-full p-1">
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col gap-3">
                    <div className="flex gap-0.5">
                      {Array.from({ length: testimonial.rating }).map(
                        (_, i) => (
                          <Star
                            key={i}
                            className="size-4 fill-primary text-primary"
                          />
                        ),
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {testimonial.text}
                    </p>
                    <p className="mt-auto text-sm font-semibold">
                      {testimonial.name}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </section>
  );
}
