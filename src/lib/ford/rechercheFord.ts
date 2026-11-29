import type { CleFord } from "@/lib/types/cle-ford";

// La recherche du catalogue FORD. Une référence se tape comme on l'a sous les
// yeux, avec ou sans ses espaces et ses tirets : « 1063685 » trouve
// « 1 063 685 », « 4m5t15k601 » trouve « 4M5T-15K601-DC ».

// Minuscules, sans accents ni espaces en trop : « Clé  Tibbe » → « cle tibbe »
function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Sans espaces ni signes : « 4M5T-15K601-DC » → « 4m5t15k601dc »
function compacter(texte: string) {
  return normaliser(texte).replace(/[^a-z0-9]/g, "");
}

type ReferenceIndexee = { valeur: string; compacte: string };

export type CleIndexee = {
  cle: CleFord;
  // Référence Cleacode, désignation et références Ford, normalisées
  texte: string;
  // Toutes les références compactées, Cleacode en premier
  compactees: string[];
  referencesFord: ReferenceIndexee[];
};

const ORDRE = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });

// Dans l'ordre naturel des références Cleacode : « FO21 » avant « FO108 »
export function trierCles(cles: readonly CleFord[]) {
  return [...cles].sort((a, b) =>
    ORDRE.compare(a.referenceCleacode, b.referenceCleacode),
  );
}

export function indexer(cles: readonly CleFord[]): CleIndexee[] {
  return trierCles(cles).map((cle) => {
    const referencesFord = cle.referencesFord.map((valeur) => ({
      valeur,
      compacte: compacter(valeur),
    }));
    return {
      cle,
      texte: normaliser(
        [cle.referenceCleacode, cle.titre ?? "", ...cle.referencesFord].join(
          " ",
        ),
      ),
      compactees: [
        compacter(cle.referenceCleacode),
        ...referencesFord.map((reference) => reference.compacte),
      ],
      referencesFord,
    };
  });
}

export type CleTrouvee = {
  cle: CleFord;
  // Les références Ford qui répondent à la recherche : affichées en premier
  // et surlignées
  trouvees: string[];
};

type Recherche = {
  entiere: string;
  mots: { texte: string; compacte: string }[];
};

function lireRecherche(texte: string): Recherche {
  return {
    entiere: compacter(texte),
    mots: normaliser(texte)
      .split(" ")
      .filter(Boolean)
      .map((mot) => ({ texte: mot, compacte: compacter(mot) })),
  };
}

// 3 : une référence est exactement celle cherchée ; 2 : une référence la
// contient ; 1 : chaque mot est quelque part, désignation comprise ; 0 : rien
function pertinence(entree: CleIndexee, { entiere, mots }: Recherche) {
  if (entiere !== "") {
    if (entree.compactees.includes(entiere)) return 3;
    if (entree.compactees.some((reference) => reference.includes(entiere))) {
      return 2;
    }
  }
  const tousLesMots = mots.every(
    (mot) =>
      entree.texte.includes(mot.texte) ||
      (mot.compacte !== "" &&
        entree.compactees.some((reference) =>
          reference.includes(mot.compacte),
        )),
  );
  return tousLesMots ? 1 : 0;
}

// Deux caractères au moins pour surligner : un « 1 » seul surlignerait
// presque toutes les références
const SURLIGNAGE_MIN = 2;

function referencesTrouvees(entree: CleIndexee, { entiere, mots }: Recherche) {
  // La recherche entière d'abord : « 1 063 685 » surligne la référence
  // trouvée, pas chacun de ses morceaux
  const entieres = entree.referencesFord.filter(
    (reference) =>
      entiere.length >= SURLIGNAGE_MIN && reference.compacte.includes(entiere),
  );
  if (entieres.length > 0) return entieres.map(({ valeur }) => valeur);

  // Sinon, les références qui contiennent un des mots
  return entree.referencesFord
    .filter((reference) =>
      mots.some(
        (mot) =>
          mot.compacte.length >= SURLIGNAGE_MIN &&
          reference.compacte.includes(mot.compacte),
      ),
    )
    .map(({ valeur }) => valeur);
}

export function chercher(
  index: readonly CleIndexee[],
  texte: string,
): CleTrouvee[] {
  const recherche = lireRecherche(texte);
  if (recherche.mots.length === 0) {
    return index.map(({ cle }) => ({ cle, trouvees: [] }));
  }

  return (
    index
      .map((entree) => ({ entree, score: pertinence(entree, recherche) }))
      .filter(({ score }) => score > 0)
      // Le tri est stable : à pertinence égale, l'ordre des références reste
      .sort((a, b) => b.score - a.score)
      .map(({ entree }) => ({
        cle: entree.cle,
        trouvees: referencesTrouvees(entree, recherche),
      }))
  );
}
