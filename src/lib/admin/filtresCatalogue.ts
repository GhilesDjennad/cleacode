import {
  alertesCle,
  type Alerte,
  type CleAdmin,
  type TypeCle,
} from "@/lib/admin/reglesCatalogue";
import { classerParReference, compacter } from "@/lib/catalogue/recherche";

// La recherche et les filtres de la liste, et leur place dans l'adresse
// (?q=…&marque=…&type=…&photo=sans&revoir=1, ?cle=… ou ?ajout=1 pour le
// panneau). Tout le catalogue est chargé : le tri se fait dans le navigateur.

export type Filtres = {
  recherche: string;
  marque: string | null;
  type: TypeCle | null;
  sansPhoto: boolean;
  aRevoir: boolean;
};

// Ce que le panneau montre
export type Cible =
  | { mode: "ajout" }
  | { mode: "cle"; reference: string }
  | null;

export const AUCUN_FILTRE: Filtres = {
  recherche: "",
  marque: null,
  type: null,
  sansPhoto: false,
  aRevoir: false,
};

type Parametres = {
  get(nom: string): string | null;
  has(nom: string): boolean;
};

const TYPES_ADRESSE: Record<string, TypeCle> = {
  individuelle: "INDIVIDUELLE",
  passe: "PASSE",
};

export function lireFiltres(parametres: Parametres): Filtres {
  return {
    recherche: parametres.get("q") ?? "",
    marque: parametres.get("marque") || null,
    type: TYPES_ADRESSE[parametres.get("type") ?? ""] ?? null,
    sansPhoto: parametres.get("photo") === "sans",
    aRevoir: parametres.has("revoir"),
  };
}

export function lireCible(parametres: Parametres): Cible {
  if (parametres.has("ajout")) return { mode: "ajout" };
  const reference = parametres.get("cle");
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
  if (filtres.marque) parametres.set("marque", filtres.marque);
  if (filtres.type) parametres.set("type", filtres.type.toLowerCase());
  if (filtres.sansPhoto) parametres.set("photo", "sans");
  if (filtres.aRevoir) parametres.set("revoir", "1");
  if (cible?.mode === "ajout") parametres.set("ajout", "1");
  if (cible?.mode === "cle") parametres.set("cle", cible.reference);
  const texte = parametres.toString();
  return texte ? `${chemin}?${texte}` : chemin;
}

export function filtresActifs(filtres: Filtres) {
  return Boolean(
    filtres.recherche.trim() ||
    filtres.marque ||
    filtres.type ||
    filtres.sansPhoto ||
    filtres.aRevoir,
  );
}

// --- Recherche ---

// Minuscules, sans accents ni espaces superflus : « Héraclès » = « heracles »
export function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export type CleIndexee = {
  cle: CleAdmin;
  // Référence, marques et modèle, normalisés
  texte: string;
  // La référence sans espaces ni tirets
  reference: string;
  alertes: Alerte[];
};

export function indexer(cles: CleAdmin[]): CleIndexee[] {
  return cles.map((cle) => ({
    cle,
    texte: normaliser(
      [
        cle.reference,
        cle.marquePrincipale,
        cle.marqueAlternative ?? "",
        cle.modele,
      ].join(" "),
    ),
    reference: compacter(cle.reference),
    alertes: alertesCle(cle),
  }));
}

export type Resultat = {
  cles: CleIndexee[];
  // Pour chaque filtre, le nombre de clés qu'il donnerait avec les autres filtres
  parMarque: Map<string, number>;
  sansPhoto: number;
  aRevoir: number;
};

// Chaque mot cherché doit apparaître dans la référence, une marque ou le modèle
export function filtrer(index: CleIndexee[], filtres: Filtres): Resultat {
  const mots = normaliser(filtres.recherche).split(" ").filter(Boolean);
  const resultat: Resultat = {
    cles: [],
    parMarque: new Map(),
    sansPhoto: 0,
    aRevoir: 0,
  };

  for (const entree of index) {
    const { cle } = entree;
    const recherche = mots.every((mot) => {
      const colle = compacter(mot);
      return (
        entree.texte.includes(mot) ||
        (colle !== "" && entree.reference.includes(colle))
      );
    });
    const marque = !filtres.marque || cle.marquePrincipale === filtres.marque;
    const type = !filtres.type || cle.type === filtres.type;
    const sansPhoto = !cle.image;
    const aRevoir = entree.alertes.length > 0;
    const photoRetenue = !filtres.sansPhoto || sansPhoto;
    const revueRetenue = !filtres.aRevoir || aRevoir;

    if (recherche && type && photoRetenue && revueRetenue) {
      resultat.parMarque.set(
        cle.marquePrincipale,
        (resultat.parMarque.get(cle.marquePrincipale) ?? 0) + 1,
      );
    }
    if (recherche && marque && type && revueRetenue && sansPhoto)
      resultat.sansPhoto += 1;
    if (recherche && marque && type && photoRetenue && aRevoir)
      resultat.aRevoir += 1;
    if (recherche && marque && type && photoRetenue && revueRetenue)
      resultat.cles.push(entree);
  }
  resultat.cles = classerParReference(resultat.cles, mots);
  return resultat;
}

const ORDRE = new Intl.Collator("fr", { sensitivity: "base", numeric: true });

// Les marques principales du catalogue, de A à Z
export function marquesDu(cles: CleAdmin[]) {
  return [...new Set(cles.map((cle) => cle.marquePrincipale))].sort(
    ORDRE.compare,
  );
}

// Par marque, puis modèle, puis référence (« C20AS2 » avant « C20AS10 »)
export function trierCles(cles: CleAdmin[]) {
  return [...cles].sort(
    (a, b) =>
      ORDRE.compare(a.marquePrincipale, b.marquePrincipale) ||
      ORDRE.compare(a.modele, b.modele) ||
      ORDRE.compare(a.reference, b.reference),
  );
}

// Les valeurs déjà employées, proposées pendant la saisie
export function valeursDistinctes(valeurs: (string | null)[]) {
  return [
    ...new Set(valeurs.map((valeur) => valeur?.trim() ?? "").filter(Boolean)),
  ].sort(ORDRE.compare);
}

export function pluriel(
  nombre: number,
  singulier: string,
  plurielForme = `${singulier}s`,
) {
  return `${nombre} ${nombre > 1 ? plurielForme : singulier}`;
}
