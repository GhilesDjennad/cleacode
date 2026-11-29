import type { CleFordAdmin } from "@/lib/admin/reglesCatalogueFord";

// La recherche et le filtre de la liste, et leur place dans l'adresse
// (?q=…&photo=sans, ?cle=… ou ?ajout=1 pour le panneau). Tout le catalogue
// est chargé : la recherche se fait dans le navigateur.

export type Filtres = {
  recherche: string;
  sansPhoto: boolean;
};

// Ce que le panneau montre
export type Cible =
  | { mode: "ajout" }
  | { mode: "cle"; reference: string }
  | null;

export const AUCUN_FILTRE: Filtres = { recherche: "", sansPhoto: false };

type Parametres = {
  get(nom: string): string | null;
  has(nom: string): boolean;
};

export function lireFiltres(parametres: Parametres): Filtres {
  return {
    recherche: parametres.get("q") ?? "",
    sansPhoto: parametres.get("photo") === "sans",
  };
}

export function lireCible(parametres: Parametres): Cible {
  if (parametres.has("ajout")) return { mode: "ajout" };
  const reference = parametres.get("cle")?.trim();
  return reference ? { mode: "cle", reference } : null;
}

export function memeCible(a: Cible, b: Cible) {
  if (a === null || b === null) return a === b;
  if (a.mode === "ajout" || b.mode === "ajout") return a.mode === b.mode;
  return a.reference === b.reference;
}

export function adresseCatalogue(
  chemin: string,
  filtres: Filtres,
  cible: Cible,
) {
  const parametres = new URLSearchParams();
  const recherche = filtres.recherche.trim();
  if (recherche) parametres.set("q", recherche);
  if (filtres.sansPhoto) parametres.set("photo", "sans");
  if (cible?.mode === "ajout") parametres.set("ajout", "1");
  if (cible?.mode === "cle") parametres.set("cle", cible.reference);
  const texte = parametres.toString();
  return texte ? `${chemin}?${texte}` : chemin;
}

export function filtresActifs(filtres: Filtres) {
  return Boolean(filtres.recherche.trim() || filtres.sansPhoto);
}

// --- Recherche ---

// Minuscules, sans accents ni espaces superflus : « Fiesta Été » = « fiesta ete »
export function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Sans espaces ni signes : « BK2T-15K601-AA » = « bk2t15k601aa »
function compacter(texte: string) {
  return normaliser(texte).replace(/[^a-z0-9]/g, "");
}

type ReferenceIndexee = { valeur: string; texte: string; compacte: string };

export type CleIndexee = {
  cle: CleFordAdmin;
  // Référence, titre et références Ford, normalisés ; et les mêmes compactés
  texte: string;
  compacte: string;
  references: ReferenceIndexee[];
};

export function indexer(cles: readonly CleFordAdmin[]): CleIndexee[] {
  return cles.map((cle) => {
    const references = cle.referencesFord.map((valeur) => ({
      valeur,
      texte: normaliser(valeur),
      compacte: compacter(valeur),
    }));
    return {
      cle,
      texte: normaliser(
        [cle.reference, cle.titre ?? "", ...cle.referencesFord].join(" "),
      ),
      compacte: [
        compacter(cle.reference),
        ...references.map((reference) => reference.compacte),
      ].join(" "),
      references,
    };
  });
}

type Mot = { texte: string; compacte: string };

function contient(entree: { texte: string; compacte: string }, mot: Mot) {
  return (
    entree.texte.includes(mot.texte) ||
    (mot.compacte !== "" && entree.compacte.includes(mot.compacte))
  );
}

export type CleTrouvee = {
  cle: CleFordAdmin;
  // Les références Ford qui répondent à la recherche, à montrer en premier
  trouvees: string[];
};

export type Resultat = {
  cles: CleTrouvee[];
  // Le nombre de clés sans photo que donnerait la recherche en cours
  sansPhoto: number;
};

// Chaque mot cherché doit apparaître dans la référence, le titre ou une
// référence Ford, avec ou sans ses tirets et ses espaces
export function filtrer(
  index: readonly CleIndexee[],
  filtres: Filtres,
): Resultat {
  const mots: Mot[] = normaliser(filtres.recherche)
    .split(" ")
    .filter(Boolean)
    .map((mot) => ({ texte: mot, compacte: compacter(mot) }));
  const resultat: Resultat = { cles: [], sansPhoto: 0 };

  for (const entree of index) {
    if (!mots.every((mot) => contient(entree, mot))) continue;
    const sansPhoto = !entree.cle.image;
    if (sansPhoto) resultat.sansPhoto += 1;
    if (filtres.sansPhoto && !sansPhoto) continue;
    const trouvees =
      mots.length === 0
        ? []
        : entree.references
            .filter((reference) => mots.some((mot) => contient(reference, mot)))
            .map((reference) => reference.valeur);
    resultat.cles.push({ cle: entree.cle, trouvees });
  }
  return resultat;
}

const ORDRE = new Intl.Collator("fr", { sensitivity: "base", numeric: true });

// Par référence Cleacode, dans l'ordre naturel : « FO-HU2 » avant « FO-HU10 »
export function trierCles(cles: CleFordAdmin[]) {
  return [...cles].sort((a, b) => ORDRE.compare(a.reference, b.reference));
}

export function pluriel(
  nombre: number,
  singulier: string,
  plurielForme = `${singulier}s`,
) {
  return `${nombre.toLocaleString("fr-FR")} ${nombre > 1 ? plurielForme : singulier}`;
}
