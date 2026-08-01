type Engagement = {
  highlight: string;
  description: string;
};

const engagements: Engagement[] = [
  {
    highlight: "—",
    description: "Texte à définir",
  },
  {
    highlight: "—",
    description: "Texte à définir",
  },
  {
    highlight: "—",
    description: "Texte à définir",
  },
];

export function Engagements() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-10 text-center text-2xl font-bold sm:text-3xl">
          Nos engagements
        </h2>
        <div className="flex flex-col items-center divide-y sm:flex-row sm:justify-center sm:divide-x sm:divide-y-0">
          {engagements.map((engagement, index) => (
            <div
              key={index}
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
