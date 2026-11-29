// Les règles du catalogue des clés brevetées, communes à la page (navigateur)
// et aux server actions : ce que chaque option change pour le client, la
// lecture et la vérification de la saisie, la forme d'une ligne de la base.
// Rien ici ne lit la base.

export const TYPES_CLE = ["INDIVIDUELLE", "PASSE"] as const;
export type TypeCle = (typeof TYPES_CLE)[number];

// Les valeurs de cles_brevetees.prerequis, telles que la fiche publique les lit
export const NUMERO_CLE = "FOURNIR LE N° DE CLE";
export const CARTE = "FOURNIR CARTE OU JUSTIFICATIFS";
export const SUPPLEMENT_SANS_CARTE = "SI PERTE CARTE = RENOUVELLEMENT PAYANT";
export const CLE_MODELE = "CLE MODELE A FOURNIR OBLIGATOIREMENT";
// Ancienne option : la fiche publique l'ignore volontairement
export const ANCIEN_NUMERO_CARTE = "N° DE CARTE OU JUSTIFICATIFS";

const PREREQUIS = [
  NUMERO_CLE,
  CARTE,
  SUPPLEMENT_SANS_CARTE,
  CLE_MODELE,
  ANCIEN_NUMERO_CARTE,
] as const;
export type Prerequis = (typeof PREREQUIS)[number];

// Une clé telle que l'administration la manipule
export type CleAdmin = {
  reference: string;
  marquePrincipale: string;
  marqueAlternative: string | null;
  modele: string;
  type: TypeCle;
  prix: number;
  prixPro: number | null;
  delaiLivraison: string | null;
  prerequis: Prerequis[];
  // Payé en plus par le client sans carte, avec l'option SUPPLEMENT_SANS_CARTE
  supplementSansCarte: number | null;
  // Les lignes « Indication pour aide à l'identification » de la fiche
  designation: string[];
  // Nom du fichier de la photo (ou ancien chemin, ou adresse complète)
  image: string | null;
  // Les attestations proposées au client qui n'a pas sa carte
  attestations: string[];
};

export type AttestationProposee = { id: string; nom: string };

export function estPrerequis(valeur: unknown): valeur is Prerequis {
  return PREREQUIS.some((prerequis) => prerequis === valeur);
}

export function lireType(valeur: unknown): TypeCle {
  return valeur === "PASSE" ? "PASSE" : "INDIVIDUELLE";
}

// --- Montants ---

const EUROS = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

// « 45,50 € »
export function formaterPrix(montant: number) {
  return EUROS.format(montant);
}

// La valeur d'un champ de prix : « 45,50 »
export function montantSaisi(montant: number) {
  return montant.toFixed(2).replace(".", ",");
}

type Montant =
  | { etat: "vide" }
  | { etat: "invalide" }
  | { etat: "ok"; valeur: number };

// « 45 », « 45,5 », « 45.50 » ou « 45,50 € » ; espaces et symbole euro ignorés
export function lireMontant(texte: string): Montant {
  const nettoye = texte.replace(/[\s€]/g, "").replace(",", ".");
  if (nettoye === "") return { etat: "vide" };
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(nettoye)) return { etat: "invalide" };
  return { etat: "ok", valeur: Number(nettoye) };
}

// --- La saisie du panneau ---

// Les champs du formulaire, tels que tapés ou cochés
export type SaisieCle = {
  reference: string;
  marquePrincipale: string;
  marqueAlternative: string;
  modele: string;
  type: TypeCle;
  prix: string;
  prixPro: string;
  delaiLivraison: string;
  numeroCle: boolean;
  carte: boolean;
  // Vide : pas de supplément
  supplementSansCarte: string;
  cleModele: boolean;
  ancienNumeroCarte: boolean;
  attestations: string[];
  // Une indication par ligne
  designation: string;
  image: string | null;
};

export function saisieVierge(): SaisieCle {
  return {
    reference: "",
    marquePrincipale: "",
    marqueAlternative: "",
    modele: "",
    type: "INDIVIDUELLE",
    prix: "",
    prixPro: "",
    delaiLivraison: "",
    numeroCle: false,
    carte: false,
    supplementSansCarte: "",
    cleModele: false,
    ancienNumeroCarte: false,
    attestations: [],
    designation: "",
    image: null,
  };
}

export function saisieDepuisCle(cle: CleAdmin): SaisieCle {
  // Sans montant, l'option du supplément n'a jamais rien ajouté au total :
  // le champ part vide
  const supplement =
    cle.prerequis.includes(SUPPLEMENT_SANS_CARTE) && cle.supplementSansCarte
      ? cle.supplementSansCarte
      : null;
  return {
    reference: cle.reference,
    marquePrincipale: cle.marquePrincipale,
    marqueAlternative: cle.marqueAlternative ?? "",
    modele: cle.modele,
    type: cle.type,
    prix: montantSaisi(cle.prix),
    prixPro: cle.prixPro === null ? "" : montantSaisi(cle.prixPro),
    delaiLivraison: cle.delaiLivraison ?? "",
    numeroCle: cle.prerequis.includes(NUMERO_CLE),
    carte: cle.prerequis.includes(CARTE),
    supplementSansCarte: supplement === null ? "" : montantSaisi(supplement),
    cleModele: cle.prerequis.includes(CLE_MODELE),
    ancienNumeroCarte: cle.prerequis.includes(ANCIEN_NUMERO_CARTE),
    attestations: cle.attestations,
    designation: cle.designation.join("\n"),
    image: cle.image,
  };
}

// Lettres, chiffres et + - _ . : la référence finit dans l'adresse de la fiche
const FORME_REFERENCE = /^[A-Z0-9][A-Z0-9+\-_.]*$/;

// Ce qui est tapé dans le champ Référence : majuscules, sans espace
export function referenceSaisie(texte: string) {
  return texte.toUpperCase().replace(/\s+/g, "");
}

// Ce qu'une ligne de cles_brevetees reçoit, en plus de sa référence
export type ChampsCle = {
  marque_principale: string;
  marque_alternative: string | null;
  modele: string;
  type: TypeCle;
  prix: number;
  prix_pro: number | null;
  delai_livraison: string | null;
  prerequis: Prerequis[];
  supplement_sans_carte: number | null;
  designation: string[] | null;
  image: string | null;
  attestations: string[];
};

export type ChampVerifie =
  | "reference"
  | "marquePrincipale"
  | "marqueAlternative"
  | "modele"
  | "prix"
  | "prixPro"
  | "supplementSansCarte"
  | "delaiLivraison"
  | "designation";

export type ErreursSaisie = Partial<Record<ChampVerifie, string>>;

// L'ordre du formulaire : la première erreur est celle qui reçoit le focus
export const ORDRE_CHAMPS: ChampVerifie[] = [
  "reference",
  "marquePrincipale",
  "marqueAlternative",
  "modele",
  "prix",
  "prixPro",
  "delaiLivraison",
  "supplementSansCarte",
  "designation",
];

type Contexte = {
  nouvelle: boolean;
  // Références déjà au catalogue, en majuscules (ajout seulement)
  referencesPrises?: ReadonlySet<string>;
};

export type Analyse =
  | { ok: true; reference: string; champs: ChampsCle }
  | { ok: false; erreurs: ErreursSaisie };

// Vérifie la saisie et la traduit en ligne de la base. Le navigateur s'en sert
// pour signaler les erreurs avant l'envoi ; la server action refait le même
// contrôle, puisque tout ce qui vient du navigateur peut avoir été modifié.
export function analyserSaisie(
  saisie: SaisieCle,
  { nouvelle, referencesPrises }: Contexte,
): Analyse {
  const erreurs: ErreursSaisie = {};

  const reference = nouvelle
    ? referenceSaisie(saisie.reference)
    : saisie.reference;
  if (reference === "") erreurs.reference = "Indiquez la référence de la clé.";
  else if (nouvelle && reference.length > 40)
    erreurs.reference = "La référence ne doit pas dépasser 40 caractères.";
  else if (nouvelle && !FORME_REFERENCE.test(reference))
    erreurs.reference =
      "Utilisez uniquement des lettres, des chiffres et les signes +\u00a0-\u00a0_\u00a0.";
  else if (nouvelle && referencesPrises?.has(reference))
    erreurs.reference = "Une clé porte déjà cette référence.";

  const marquePrincipale = saisie.marquePrincipale.trim();
  if (marquePrincipale === "")
    erreurs.marquePrincipale = "Indiquez la marque de la clé.";
  else if (marquePrincipale.length > 60)
    erreurs.marquePrincipale = "La marque ne doit pas dépasser 60 caractères.";

  const marqueAlternative = saisie.marqueAlternative.trim();
  if (marqueAlternative.length > 60)
    erreurs.marqueAlternative = "La marque ne doit pas dépasser 60 caractères.";

  const modele = saisie.modele.trim();
  if (modele === "") erreurs.modele = "Indiquez le modèle de la clé.";
  else if (modele.length > 80)
    erreurs.modele = "Le modèle ne doit pas dépasser 80 caractères.";

  const prix = lireMontant(saisie.prix);
  if (prix.etat === "vide") erreurs.prix = "Indiquez le prix public.";
  else if (prix.etat === "invalide")
    erreurs.prix = "Indiquez un montant en euros, par exemple 45,50.";
  else if (prix.valeur <= 0)
    erreurs.prix = "Le prix doit être supérieur à 0 €.";

  const prixPro = lireMontant(saisie.prixPro);
  if (prixPro.etat === "invalide")
    erreurs.prixPro = "Indiquez un montant en euros, par exemple 38,00.";
  else if (prixPro.etat === "ok" && prixPro.valeur <= 0)
    erreurs.prixPro =
      "Laissez ce champ vide pour appliquer le prix public aux pros.";

  const delaiLivraison = saisie.delaiLivraison.trim();
  if (delaiLivraison.length > 60)
    erreurs.delaiLivraison = "Le délai ne doit pas dépasser 60 caractères.";

  // Sans l'option « carte », le champ du supplément est masqué et ignoré
  const supplement = lireMontant(saisie.supplementSansCarte);
  if (saisie.carte && supplement.etat === "invalide")
    erreurs.supplementSansCarte =
      "Indiquez un montant en euros, par exemple 35,00, ou laissez vide.";
  else if (saisie.carte && supplement.etat === "ok" && supplement.valeur <= 0)
    erreurs.supplementSansCarte =
      "Laissez ce champ vide s'il n'y a pas de supplément.";

  const designation = saisie.designation
    .split("\n")
    .map((ligne) => ligne.trim())
    .filter((ligne) => ligne !== "");
  if (designation.join("\n").length > 1000)
    erreurs.designation =
      "La désignation ne doit pas dépasser 1000 caractères.";

  if (Object.keys(erreurs).length > 0 || prix.etat !== "ok")
    return { ok: false, erreurs };

  // Sans l'option « carte », le supplément ne s'applique jamais : il n'est pas gardé
  const montantSupplement =
    saisie.carte && supplement.etat === "ok" && supplement.valeur > 0
      ? supplement.valeur
      : null;
  const prerequis: Prerequis[] = [];
  if (saisie.numeroCle) prerequis.push(NUMERO_CLE);
  if (saisie.carte) prerequis.push(CARTE);
  if (montantSupplement !== null) prerequis.push(SUPPLEMENT_SANS_CARTE);
  if (saisie.cleModele) prerequis.push(CLE_MODELE);
  if (saisie.ancienNumeroCarte) prerequis.push(ANCIEN_NUMERO_CARTE);

  return {
    ok: true,
    reference,
    champs: {
      marque_principale: marquePrincipale,
      marque_alternative: marqueAlternative || null,
      modele,
      type: saisie.type,
      prix: prix.valeur,
      prix_pro: prixPro.etat === "ok" ? prixPro.valeur : null,
      delai_livraison: delaiLivraison || null,
      prerequis,
      supplement_sans_carte: montantSupplement,
      designation: designation.length > 0 ? designation : null,
      image: saisie.image,
      attestations: [...new Set(saisie.attestations)],
    },
  };
}

// Ce qui distingue deux saisies pour le client : « 45,5 » et « 45,50 » sont
// le même prix, l'ordre des attestations ne compte pas
export function empreinte(saisie: SaisieCle) {
  const montant = (texte: string) => {
    const lu = lireMontant(texte);
    return lu.etat === "ok" ? lu.valeur : texte.trim();
  };
  return JSON.stringify([
    referenceSaisie(saisie.reference),
    saisie.marquePrincipale.trim(),
    saisie.marqueAlternative.trim(),
    saisie.modele.trim(),
    saisie.type,
    montant(saisie.prix),
    montant(saisie.prixPro),
    saisie.delaiLivraison.trim(),
    saisie.numeroCle,
    saisie.carte,
    montant(saisie.supplementSansCarte),
    saisie.cleModele,
    saisie.ancienNumeroCarte,
    [...saisie.attestations].sort(),
    saisie.designation
      .split("\n")
      .map((ligne) => ligne.trim())
      .filter(Boolean),
    saisie.image,
  ]);
}

// Lit la saisie reçue par une server action : un objet venu du navigateur,
// dont chaque champ est contrôlé. null si la forme ne correspond pas.
export function lireSaisie(valeur: unknown): SaisieCle | null {
  if (typeof valeur !== "object" || valeur === null) return null;
  const champs: Map<string, unknown> = new Map(Object.entries(valeur));
  const texte = (nom: keyof SaisieCle, max: number) => {
    const champ = champs.get(nom);
    return typeof champ === "string" && champ.length <= max ? champ : null;
  };
  const coche = (nom: keyof SaisieCle) => {
    const champ = champs.get(nom);
    return typeof champ === "boolean" ? champ : null;
  };

  const reference = texte("reference", 200);
  const marquePrincipale = texte("marquePrincipale", 200);
  const marqueAlternative = texte("marqueAlternative", 200);
  const modele = texte("modele", 200);
  const prix = texte("prix", 50);
  const prixPro = texte("prixPro", 50);
  const delaiLivraison = texte("delaiLivraison", 200);
  const supplementSansCarte = texte("supplementSansCarte", 50);
  const designation = texte("designation", 5000);
  const numeroCle = coche("numeroCle");
  const carte = coche("carte");
  const cleModele = coche("cleModele");
  const ancienNumeroCarte = coche("ancienNumeroCarte");
  const type = champs.get("type");
  const image = champs.get("image");
  const attestations = champs.get("attestations");

  if (
    reference === null ||
    marquePrincipale === null ||
    marqueAlternative === null ||
    modele === null ||
    prix === null ||
    prixPro === null ||
    delaiLivraison === null ||
    supplementSansCarte === null ||
    designation === null ||
    numeroCle === null ||
    carte === null ||
    cleModele === null ||
    ancienNumeroCarte === null
  ) {
    return null;
  }
  if (type !== "INDIVIDUELLE" && type !== "PASSE") return null;
  if (image !== null && (typeof image !== "string" || image.length > 5000))
    return null;
  if (!Array.isArray(attestations) || attestations.length > 100) return null;
  const ids = attestations.filter(
    (id): id is string =>
      typeof id === "string" && id.length > 0 && id.length <= 100,
  );
  if (ids.length !== attestations.length) return null;

  return {
    reference,
    marquePrincipale,
    marqueAlternative,
    modele,
    type,
    prix,
    prixPro,
    delaiLivraison,
    numeroCle,
    carte,
    supplementSansCarte,
    cleModele,
    ancienNumeroCarte,
    attestations: ids,
    designation,
    image,
  };
}

// --- Ce qui mérite d'être revu ---

export type Alerte = "attestations-masquees" | "prix-pro-eleve";

export const TEXTES_ALERTES: Record<Alerte, string> = {
  "attestations-masquees":
    "Les attestations liées ne sont pas proposées au client\u00a0: l'option «\u00a0Carte de propriété ou justificatifs\u00a0» n'est pas cochée.",
  "prix-pro-eleve":
    "Le prix pro est plus élevé que le prix public\u00a0: un client pro paierait plus cher.",
};

// En abrégé, dans la liste
export const LIBELLES_ALERTES: Record<Alerte, string> = {
  "attestations-masquees": "Attestations non proposées",
  "prix-pro-eleve": "Prix pro plus élevé",
};

// Ce que la fiche publique fait réellement de la clé, et qui ne correspond
// sans doute pas à l'intention
export function alertesCle(
  cle: Pick<CleAdmin, "prerequis" | "attestations" | "prix" | "prixPro">,
): Alerte[] {
  const alertes: Alerte[] = [];
  if (cle.attestations.length > 0 && !cle.prerequis.includes(CARTE))
    alertes.push("attestations-masquees");
  if (cle.prixPro !== null && cle.prixPro > cle.prix)
    alertes.push("prix-pro-eleve");
  return alertes;
}

// Les mêmes contrôles, sur la saisie en cours
export function alertesSaisie(saisie: SaisieCle): Alerte[] {
  const prix = lireMontant(saisie.prix);
  const prixPro = lireMontant(saisie.prixPro);
  return alertesCle({
    prerequis: saisie.carte ? [CARTE] : [],
    attestations: saisie.attestations,
    prix: prix.etat === "ok" ? prix.valeur : Number.POSITIVE_INFINITY,
    prixPro: prixPro.etat === "ok" ? prixPro.valeur : null,
  });
}

// La fiche publique de la clé
export function adresseFiche(reference: string) {
  return `/cles-brevetees/catalogue/${encodeURIComponent(reference)}`;
}
