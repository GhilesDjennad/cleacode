import { filtreNumeroCourt } from "@/lib/numeroCourt";

// La recherche commune aux commandes et aux demandes de devis : chaque mot doit
// se trouver dans le nom, le prénom, l'e-mail ou le téléphone, ou être un
// numéro de commande ou de demande.

const CHAMPS_TEXTE = ["nom", "prenom", "email"];

// Un numéro tapé avec des espaces ou des points, entre deux espaces
const NUMERO_ESPACE = /(?<!\S)[+(]?\d[\d\s.()-]*(?!\S)/g;

// Les mots cherchés, sans les caractères qui ont un sens dans un filtre
// PostgREST (virgules, parenthèses, jokers). Un numéro de téléphone ne fait
// qu'un mot : « Dupont 06 12 34 56 78 » → « Dupont » et « 0612345678 ».
export function motsRecherche(recherche: string) {
  return recherche
    .replace(NUMERO_ESPACE, (numero) => numero.replace(/[\s.()-]/g, ""))
    .split(" ")
    .map((mot) => mot.replace(/[^\p{L}\p{N}@.+'-]/gu, ""))
    .filter(Boolean)
    .slice(0, 5);
}

// Compare les chiffres seuls, quel que soit ce qui les sépare dans la base.
// « 0612 », « +33612 » et « 0033612 » trouvent tous « 06.12… » et « +33 6 12… ».
function filtreTelephone(mot: string) {
  if (!/^\+?\d+$/.test(mot)) return [];
  const francais = /^(?:\+33|0033|0(?!0))0?(\d*)$/.exec(mot);
  const chiffres = francais
    ? ["(0|33)", ...francais[1]]
    : [...mot.replace(/^(\+|00)(?=\d)/, "")];
  return [`telephone.match."${chiffres.join("[^0-9]*")}"`];
}

export function avecRecherche<Requete extends { or(filtres: string): Requete }>(
  requete: Requete,
  mots: string[],
) {
  return mots.reduce(
    (suite, mot) =>
      suite.or(
        [
          ...CHAMPS_TEXTE.map((champ) => `${champ}.ilike.*${mot}*`),
          ...filtreTelephone(mot),
          ...filtreNumeroCourt(mot),
        ].join(","),
      ),
    requete,
  );
}
