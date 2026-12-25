// Les coordonnées demandées à l'étape de commande : vérification, mise en
// forme pour le serveur, et brouillon gardé dans l'onglet (pour les retrouver
// après un paiement annulé chez Stripe).

export type Coordonnees = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  rue: string;
  codePostal: string;
  ville: string;
};

export type ChampCoordonnees = keyof Coordonnees;

// Ordre du formulaire : celui des messages d'erreur
export const CHAMPS: ChampCoordonnees[] = [
  "prenom",
  "nom",
  "email",
  "telephone",
  "rue",
  "codePostal",
  "ville",
];

export const COORDONNEES_VIDES: Coordonnees = {
  prenom: "",
  nom: "",
  email: "",
  telephone: "",
  rue: "",
  codePostal: "",
  ville: "",
};

const FORME_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sans indicatif, le numéro est français
export function estInternational(telephone: string) {
  return /^(\+|00)/.test(telephone.trim());
}

// « 06 12 34 56 78 » → « +33 6 12 34 56 78 ». Un numéro avec indicatif
// (« +32 470 12 34 56 », « 0032… ») reste tel quel, « 00 » devenant « + ».
// null : numéro incomplet.
export function normaliserTelephone(saisie: string): string | null {
  const brut = saisie.trim();
  if (estInternational(brut)) {
    const numero = brut.replace(/^00/, "+").replace(/\s+/g, " ");
    const chiffres = numero.replace(/\D/g, "");
    return chiffres.length >= 8 && chiffres.length <= 15 ? numero : null;
  }
  const chiffres = brut.replace(/[\s.-]/g, "");
  if (!/^0[1-9]\d{8}$/.test(chiffres)) return null;
  const paires = chiffres.slice(2).match(/\d{2}/g) ?? [];
  return `+33 ${chiffres.slice(1, 2)} ${paires.join(" ")}`;
}

// Message d'erreur du téléphone, ou undefined s'il est correct
export function verifierTelephone(saisie: string): string | undefined {
  if (!saisie.trim()) return "Indiquez votre numéro de téléphone.";
  return normaliserTelephone(saisie)
    ? undefined
    : "Ce numéro de téléphone semble incomplet : 10 chiffres pour un numéro français, ou l'indicatif devant un numéro étranger (+32…).";
}

// Message d'erreur d'un champ, ou undefined s'il est correct
export function verifierChamp(
  champ: ChampCoordonnees,
  coordonnees: Coordonnees,
): string | undefined {
  const valeur = coordonnees[champ].trim();
  switch (champ) {
    case "prenom":
      return valeur ? undefined : "Indiquez votre prénom.";
    case "nom":
      return valeur ? undefined : "Indiquez votre nom.";
    case "email":
      if (!valeur) return "Indiquez votre adresse e-mail.";
      return FORME_EMAIL.test(valeur)
        ? undefined
        : "Cette adresse e-mail semble incomplète. Exemple : nom@exemple.fr";
    case "telephone":
      return verifierTelephone(valeur);
    case "rue":
      return valeur ? undefined : "Indiquez votre adresse : numéro et rue.";
    case "codePostal":
      if (!valeur) return "Indiquez le code postal.";
      // Numéro français : adresse en France, code à 5 chiffres
      if (!estInternational(coordonnees.telephone)) {
        return /^\d{5}$/.test(valeur)
          ? undefined
          : "Le code postal compte 5 chiffres.";
      }
      return /^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/.test(valeur)
        ? undefined
        : "Ce code postal semble incorrect.";
    case "ville":
      return valeur ? undefined : "Indiquez la ville.";
  }
}

export type ErreurChamp = { id: ChampCoordonnees; message: string };

export function verifierCoordonnees(coordonnees: Coordonnees): ErreurChamp[] {
  return CHAMPS.flatMap((id) => {
    const message = verifierChamp(id, coordonnees);
    return message ? [{ id, message }] : [];
  });
}

// Ce qui part au serveur : espaces retirés, téléphone au format international
export function mettreEnForme(coordonnees: Coordonnees): Coordonnees {
  const propres = { ...coordonnees };
  for (const champ of CHAMPS) propres[champ] = coordonnees[champ].trim();
  propres.telephone =
    normaliserTelephone(coordonnees.telephone) ?? propres.telephone;
  return propres;
}

// Brouillon : sessionStorage, effacé à la fermeture de l'onglet. Le stockage
// peut être indisponible (navigation privée) : on fait alors sans.
const CLE_BROUILLON = "cleacode-commande-coordonnees";

export function lireBrouillon(): Coordonnees {
  const brouillon = { ...COORDONNEES_VIDES };
  try {
    const lu: unknown = JSON.parse(
      sessionStorage.getItem(CLE_BROUILLON) ?? "null",
    );
    if (typeof lu !== "object" || lu === null) return brouillon;
    for (const [cle, valeur] of Object.entries(lu)) {
      const champ = CHAMPS.find((nom) => nom === cle);
      if (champ && typeof valeur === "string") {
        brouillon[champ] = valeur.slice(0, 200);
      }
    }
  } catch {
    // Brouillon illisible : formulaire vide
  }
  return brouillon;
}

export function enregistrerBrouillon(coordonnees: Coordonnees) {
  try {
    sessionStorage.setItem(CLE_BROUILLON, JSON.stringify(coordonnees));
  } catch {
    // Stockage plein ou refusé : le brouillon n'est simplement pas gardé
  }
}
