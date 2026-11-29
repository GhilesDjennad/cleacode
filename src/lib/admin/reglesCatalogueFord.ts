// Les règles d'une clé du catalogue FORD : ce que la page affiche, et ce que
// le panneau et les server actions vérifient. Le navigateur s'en sert pour
// signaler les erreurs avant l'envoi ; les server actions refont les mêmes
// contrôles, puisque tout ce qui vient du navigateur peut avoir été modifié.

export type CleFordAdmin = {
  id: string;
  // La référence Cleacode, unique dans le catalogue
  reference: string;
  titre: string | null;
  referencesFord: string[];
  prix: number;
  // L'adresse de la photo, telle qu'enregistrée
  image: string | null;
};

// --- Prix ---

const EUROS = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

export function formaterPrix(montant: number) {
  return EUROS.format(montant);
}

// Un prix tel qu'il s'écrit dans le champ : « 34,50 »
export function montantSaisi(montant: number) {
  return montant.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  });
}

type Montant =
  | { etat: "vide" }
  | { etat: "invalide" }
  | { etat: "ok"; valeur: number };

// « 34,50 », « 34.5 » ou « 34,50 € » : un montant en euros, au centime près
export function lireMontant(texte: string): Montant {
  const nettoye = texte.replace(/[\s€]/g, "").replace(",", ".");
  if (nettoye === "") return { etat: "vide" };
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(nettoye)) return { etat: "invalide" };
  return { etat: "ok", valeur: Number(nettoye) };
}

// --- Références ---

// Lettres, chiffres et + - _ . / : la référence est reprise sur les commandes
const FORME_REFERENCE = /^[A-Z0-9][A-Z0-9+\-_./]*$/;

// Ce qui est tapé dans le champ Référence Cleacode : majuscules, sans espace
export function referenceSaisie(texte: string) {
  return texte.toUpperCase().replace(/\s+/g, "");
}

// Les références Ford d'un texte : une par ligne, ou séparées par des
// virgules, des points-virgules ou des tabulations (une colonne de tableur
// collée telle quelle). Une référence déjà présente, aux majuscules, espaces
// et tirets près (« 1 738 571 » et « 1738571 »), n'est gardée qu'une fois,
// telle qu'elle a été écrite la première fois.
export function lireReferencesFord(texte: string) {
  const vues = new Set<string>();
  const references: string[] = [];
  let doublons = 0;
  for (const morceau of texte.split(/[\n\r\t,;]+/)) {
    const reference = morceau.trim().replace(/\s+/g, " ");
    if (reference === "") continue;
    const cle = reference.toUpperCase().replace(/[^A-Z0-9]/g, "") || reference;
    if (vues.has(cle)) {
      doublons += 1;
      continue;
    }
    vues.add(cle);
    references.push(reference);
  }
  return { references, doublons };
}

// --- Saisie ---

export type SaisieCleFord = {
  reference: string;
  titre: string;
  // Le texte du champ, tel qu'il est tapé
  referencesFord: string;
  prix: string;
};

export function saisieVierge(): SaisieCleFord {
  return { reference: "", titre: "", referencesFord: "", prix: "" };
}

export function saisieDepuisCle(cle: CleFordAdmin): SaisieCleFord {
  return {
    reference: cle.reference,
    titre: cle.titre ?? "",
    referencesFord: cle.referencesFord.join("\n"),
    prix: montantSaisi(cle.prix),
  };
}

export type ChampVerifie = "reference" | "titre" | "referencesFord" | "prix";

export type ErreursSaisie = Partial<Record<ChampVerifie, string>>;

// L'ordre du formulaire : la première erreur est celle qui reçoit le focus
export const ORDRE_CHAMPS: ChampVerifie[] = [
  "reference",
  "prix",
  "titre",
  "referencesFord",
];

// Ce qu'une ligne de cles_ford reçoit (la photo est envoyée à part)
export type ChampsCleFord = {
  reference_cleacode: string;
  titre: string | null;
  references_ford: string[];
  prix: number;
};

type Contexte = {
  // La référence enregistrée de la clé modifiée : laissée telle quelle, elle
  // n'est pas revérifiée (une ancienne référence reste acceptée)
  referenceActuelle?: string;
  // Les références des autres clés, en majuscules
  referencesPrises?: ReadonlySet<string>;
};

export type Analyse =
  | { ok: true; champs: ChampsCleFord }
  | { ok: false; erreurs: ErreursSaisie };

export function analyserSaisie(
  saisie: SaisieCleFord,
  { referenceActuelle, referencesPrises }: Contexte = {},
): Analyse {
  const erreurs: ErreursSaisie = {};

  const inchangee =
    referenceActuelle !== undefined && saisie.reference === referenceActuelle;
  const reference = inchangee
    ? referenceActuelle
    : referenceSaisie(saisie.reference);
  if (reference.trim() === "")
    erreurs.reference = "Indiquez la référence Cleacode de la clé.";
  else if (!inchangee && reference.length > 40)
    erreurs.reference = "La référence ne doit pas dépasser 40 caractères.";
  else if (!inchangee && !FORME_REFERENCE.test(reference))
    erreurs.reference =
      "Utilisez uniquement des lettres, des chiffres et les signes + - _ . /";
  else if (!inchangee && referencesPrises?.has(reference))
    erreurs.reference = "Une autre clé porte déjà cette référence.";

  const titre = saisie.titre.trim().replace(/\s+/g, " ");
  if (titre.length > 120)
    erreurs.titre = "Le titre ne doit pas dépasser 120 caractères.";

  const { references } = lireReferencesFord(saisie.referencesFord);
  const tropLongue = references.find(
    (referenceFord) => referenceFord.length > 40,
  );
  if (references.length === 0)
    erreurs.referencesFord = "Indiquez au moins une référence Ford.";
  else if (references.length > 50)
    erreurs.referencesFord = "Indiquez au plus 50 références Ford.";
  else if (tropLongue)
    erreurs.referencesFord = `«\u00a0${tropLongue}\u00a0» dépasse 40 caractères. Une référence par ligne, ou séparez-les par des virgules.`;

  const prix = lireMontant(saisie.prix);
  if (prix.etat === "vide") erreurs.prix = "Indiquez le prix de la clé.";
  else if (prix.etat === "invalide")
    erreurs.prix = "Indiquez un montant en euros, par exemple 34,50.";
  else if (prix.valeur <= 0)
    erreurs.prix = "Le prix doit être supérieur à 0\u00a0€.";

  if (Object.keys(erreurs).length > 0 || prix.etat !== "ok")
    return { ok: false, erreurs };
  return {
    ok: true,
    champs: {
      reference_cleacode: reference,
      titre: titre || null,
      references_ford: references,
      prix: prix.valeur,
    },
  };
}

// Ce qui distingue deux saisies : « 34,5 » et « 34,50 » sont le même prix,
// une référence Ford en double ou un espace en trop ne changent rien
export function empreinte(saisie: SaisieCleFord) {
  const prix = lireMontant(saisie.prix);
  return JSON.stringify([
    referenceSaisie(saisie.reference),
    saisie.titre.trim().replace(/\s+/g, " "),
    lireReferencesFord(saisie.referencesFord).references,
    prix.etat === "ok" ? prix.valeur : saisie.prix.trim(),
  ]);
}

// La saisie reçue par une server action : chaque champ doit être un texte
// de longueur raisonnable, sinon elle est refusée en bloc
export function lireSaisie(valeur: unknown): SaisieCleFord | null {
  if (typeof valeur !== "object" || valeur === null) return null;
  const champs: Map<string, unknown> = new Map(Object.entries(valeur));
  const texte = (nom: keyof SaisieCleFord, max: number) => {
    const champ = champs.get(nom);
    return typeof champ === "string" && champ.length <= max ? champ : null;
  };
  const reference = texte("reference", 200);
  const titre = texte("titre", 1000);
  const referencesFord = texte("referencesFord", 10000);
  const prix = texte("prix", 50);
  if (
    reference === null ||
    titre === null ||
    referencesFord === null ||
    prix === null
  )
    return null;
  return { reference, titre, referencesFord, prix };
}

// --- Photo ---

// Le bucket public des photos des clés FORD
export const BUCKET_PHOTOS = "cles-ford-photos";

// Une photo recadrée pèse 100 à 300 Ko ; au-delà, ce n'en est pas une
const PHOTO_MAX = 2 * 1024 * 1024;
const TYPES_PHOTO = ["image/jpeg", "image/png", "image/webp"];

export function photoValide(photo: unknown): photo is Blob {
  return (
    photo instanceof Blob &&
    TYPES_PHOTO.includes(photo.type) &&
    photo.size > 0 &&
    photo.size <= PHOTO_MAX
  );
}

const DOSSIER_PUBLIC = `/storage/v1/object/public/${BUCKET_PHOTOS}/`;

// L'adresse d'une photo : une adresse complète ou un chemin du site est
// gardé tel quel, un simple nom de fichier est cherché dans le bucket
export function adressePhoto(image: string | null) {
  if (!image) return null;
  if (/^(https?:\/\/|\/|data:|blob:)/.test(image)) return image;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}${DOSSIER_PUBLIC}${encodeURIComponent(image)}`;
}

// Le fichier d'une photo rangée dans le bucket (null si elle est ailleurs) :
// c'est lui qui est retiré quand la photo est remplacée ou la clé supprimée
export function fichierDuBucket(image: string | null) {
  if (!image) return null;
  if (!image.includes("/")) return image;
  const position = image.indexOf(DOSSIER_PUBLIC);
  if (position === -1) return null;
  const fichier = decodeURIComponent(
    image.slice(position + DOSSIER_PUBLIC.length).split(/[?#]/)[0] ?? "",
  );
  return fichier || null;
}
