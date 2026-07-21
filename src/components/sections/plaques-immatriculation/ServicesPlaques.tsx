type TypePlaque = {
  label: string;
  description: string;
};

const typesPlaques: TypePlaque[] = [
  {
    label: "Plaque avant",
    description: "Fabrication et pose de plaque avant, aux normes en vigueur.",
  },
  {
    label: "Plaque arrière",
    description:
      "Fabrication et pose de plaque arrière, aux normes en vigueur.",
  },
  {
    label: "Plaque moto",
    description: "Format adapté aux deux-roues, conforme à la réglementation.",
  },
];

export function ServicesPlaques() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">
        Ce qu&apos;on propose
      </h2>
      <div className="grid gap-6 sm:grid-cols-3">
        {typesPlaques.map((item) => (
          <div
            key={item.label}
            className="group relative flex h-56 items-end overflow-hidden rounded-2xl bg-linear-to-br from-primary/20 to-primary/5"
          >
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />
            <div className="relative z-10 flex flex-col gap-1 p-5 text-white">
              <h3 className="text-lg font-semibold">{item.label}</h3>
              <p className="text-sm text-white/85">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
