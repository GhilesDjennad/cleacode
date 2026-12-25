import type { CleBrevetee } from "@/lib/types/catalogue";

// Recherche du catalogue, sans dépendance à React : on peut la tester seule.

// Mots que l'on tape sans qu'ils désignent une clé (« clé fichet »,
// « double vachette ») : les exiger viderait les résultats.
const MOTS_IGNORES = new Set([
  "cle",
  "cles",
  "clef",
  "clefs",
  "double",
  "doubles",
  "copie",
  "reproduction",
  "brevetee",
  "brevetees",
  "de",
  "du",
  "des",
  "la",
  "le",
  "les",
  "pour",
]);

// « Sécurifrance », « SECURIFRANCE » et « securifrance » se valent.
export function normaliser(texte: string) {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Sans espaces ni ponctuation : « c20 ay-1 » retrouve « C20AY1 ».
export function compacter(texte: string) {
  return normaliser(texte).replace(/[^a-z0-9]/g, "");
}

export type CleIndexee = {
  cle: CleBrevetee;
  // Référence, modèle et marques, normalisés
  texte: string;
  // Les mêmes, collés
  compact: string;
  // La référence seule, collée
  reference: string;
  // Marque principale et marque secondaire, normalisées
  marques: string[];
};

// Calculé une fois par chargement du catalogue, pas à chaque lettre tapée.
export function indexerCles(cles: CleBrevetee[]): CleIndexee[] {
  return cles.map((cle) => {
    const marques = [cle.marquePrincipale, cle.marqueAlternative].filter(
      (marque): marque is string => Boolean(marque),
    );
    const champs = [cle.reference, cle.modele, ...marques].join(" ");
    return {
      cle,
      texte: normaliser(champs),
      compact: compacter(champs),
      reference: compacter(cle.reference),
      marques: marques.map(normaliser),
    };
  });
}

// La référence cherchée en premier, puis celles qui commencent comme elle,
// puis celles qui la contiennent. Tapée avec des espaces (« C20 AY 1 »), elle
// passe aussi devant les clés où ses morceaux sont éparpillés.
export function classerParReference<Trouvee extends { reference: string }>(
  trouvees: Trouvee[],
  mots: string[],
): Trouvee[] {
  const cherchee = compacter(mots.join(""));
  if (cherchee === "") return trouvees;

  const rang = ({ reference }: Trouvee) => {
    if (reference === cherchee) return 0;
    if (reference.startsWith(cherchee)) return 1;
    return reference.includes(cherchee) ? 2 : 3;
  };
  // Le tri est stable : à rang égal, l'ordre du catalogue reste
  return [...trouvees].sort((a, b) => rang(a) - rang(b));
}

type Criteres = { recherche: string; marque: string };

// Chaque mot tapé doit se retrouver quelque part dans la clé, dans n'importe
// quel ordre : « 787 fichet » trouve « Fichet 787 Z ».
export function filtrerCles(
  index: CleIndexee[],
  { recherche, marque }: Criteres,
): CleBrevetee[] {
  const mots = normaliser(recherche)
    .split(/[\s,;]+/)
    .filter((mot) => mot !== "" && !MOTS_IGNORES.has(mot));
  const marqueCherchee = normaliser(marque);

  const trouvees = index.filter(
    ({ texte, compact, marques }) =>
      (marqueCherchee === "" || marques.includes(marqueCherchee)) &&
      mots.every(
        (mot) => texte.includes(mot) || compact.includes(compacter(mot)),
      ),
  );
  return classerParReference(trouvees, mots).map(({ cle }) => cle);
}

export type Marque = { nom: string; nombre: number };

// Marques principales et secondaires réunies, avec leur nombre de clés : le
// client ne sait pas laquelle des deux est « la principale ».
export function listerMarques(cles: CleBrevetee[]): Marque[] {
  const parNom = new Map<string, Marque>();
  for (const cle of cles) {
    const vues = new Set<string>();
    for (const nom of [cle.marquePrincipale, cle.marqueAlternative]) {
      if (!nom) continue;
      const cleNom = normaliser(nom);
      // Une clé dont les deux marques sont identiques ne compte qu'une fois
      if (vues.has(cleNom)) continue;
      vues.add(cleNom);
      const marque = parNom.get(cleNom);
      if (marque) marque.nombre += 1;
      else parNom.set(cleNom, { nom, nombre: 1 });
    }
  }
  return [...parNom.values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}
