type Engagement = {
  highlight: string;
  description: string;
};

const engagements: Engagement[] = [
  {
    highlight: "72h",
    description: "Décodage de votre serrure, expédition sous 72h.",
  },
  {
    highlight: "Avant 15h",
    description: "Clé au numéro reçue avant 15h, expédiée le jour même.",
  },
  {
    highlight: "Avant 12h",
    description: "Décodage reçu avant 12h, expédié le jour même.",
  },
];

export function Engagements() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-10 text-center text-2xl font-bold sm:text-3xl">
          Nos engagements
        </h2>
        <div className="flex flex-col items-center sm:flex-row sm:justify-center sm:divide-x">
          {engagements.map((engagement) => (
            <div
              key={engagement.highlight}
              className="flex flex-col items-center gap-2 px-10 py-6 text-center"
            >
              <p className="text-4xl font-bold text-primary sm:text-5xl">
                {engagement.highlight}
              </p>
              <p className="max-w-55 text-sm text-muted-foreground">
                {engagement.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
