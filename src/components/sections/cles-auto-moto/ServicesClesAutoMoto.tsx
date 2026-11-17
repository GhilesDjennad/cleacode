import Image from "next/image";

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
    <section aria-labelledby="types-cles-titre" className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2
            id="types-cles-titre"
            className="text-2xl font-bold text-balance sm:text-3xl"
          >
            Ce qu&apos;on propose
          </h2>
          <p className="text-pretty text-muted-foreground">
            Quel que soit votre véhicule, on a la solution.
          </p>
        </div>
        <ul role="list" className="mt-8 grid gap-6 md:mt-10 md:grid-cols-3">
          {typesCles.map((item) => (
            <li
              key={item.label}
              className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm"
            >
              {/* Photo décorative (alt vide) : le titre dit déjà la même chose. */}
              <div className="relative aspect-16/9 sm:aspect-21/9 md:aspect-3/2">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 347px, (min-width: 768px) 33vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col gap-1.5 p-5">
                <h3 className="text-lg font-semibold text-balance">
                  {item.label}
                </h3>
                <p className="text-sm text-pretty text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
