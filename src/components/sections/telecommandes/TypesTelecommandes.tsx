type Automatisme = {
  label: string;
};

const automatismes: Automatisme[] = [
  { label: "Portails" },
  { label: "Portes de garage" },
  { label: "Barrières de parking" },
  { label: "Volets roulants" },
  { label: "Badges d'accès" },
  { label: "Autres automatismes" },
];

export function TypesTelecommandes() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">
        Tous types d&apos;automatismes et de badges
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {automatismes.map((item) => (
          <div
            key={item.label}
            className="group relative flex h-48 items-end overflow-hidden rounded-2xl bg-linear-to-br from-primary/20 to-primary/5"
          >
            {/* Overlay dégradé pour la lisibilité du texte */}
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

            {/* Texte */}
            <h3 className="relative z-10 p-5 text-lg font-semibold text-white">
              {item.label}
            </h3>
          </div>
        ))}
      </div>
    </section>
  );
}
