type Raison = {
  titre: string;
  texte: string;
};

// Le premier texte ne donne volontairement pas de chiffre : « Plus de X ans »
// était un texte provisoire. Quand l'année de création est confirmée, on écrit
// « Plus de 25 ans d'expérience… » (par exemple).
const raisons: Raison[] = [
  {
    titre: "Savoir-faire",
    texte:
      "Une expérience de terrain dans la reproduction de clés et la serrurerie.",
  },
  {
    titre: "Sécurité reconnue",
    texte:
      "Agréé par les principales compagnies d'assurance, matériel professionnel reconnu.",
  },
  {
    titre: "Transparence",
    texte:
      "Des devis clairs, sans engagement, pour particuliers comme professionnels.",
  },
];

export function WhyChooseUs() {
  return (
    <section aria-labelledby="pourquoi-titre">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <h2
          id="pourquoi-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Pourquoi nous choisir
        </h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
          {raisons.map(({ titre, texte }) => (
            <li key={titre} className="border-t-2 border-primary pt-5">
              <h3 className="text-xl font-semibold text-primary">{titre}</h3>
              <p className="mt-2 text-pretty text-muted-foreground">{texte}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
