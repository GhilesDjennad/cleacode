import type { inviterClient, modifierClient } from "@/lib/clients/actions";
import type { Client } from "@/lib/types/client";

// La fiche d'un client pro : ce que la page en affiche (nom, adresse postale,
// téléphones, dates) et sa saisie (formulaire de modification et
// d'invitation, vérifications, données envoyées aux server actions).

// Le seul type de client géré ici ; les autres types éventuels sont conservés
export const FORD = "FORD";

// --- Affichage ---

export function nomAffiche(
  client: Pick<Client, "nomSociete" | "numeroClient">,
) {
  return client.nomSociete?.trim() || `Client ${client.numeroClient}`;
}

export function aAccesFord(client: Pick<Client, "typesClient">) {
  return client.typesClient?.includes(FORD) ?? false;
}

// Minuscules, sans accents ni espaces superflus : « Hôtel » = « hotel »
export function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Un pays vide compte pour la France, comme sur le reste du site
export function estFrance(pays: string | undefined) {
  const nom = normaliser(pays ?? "");
  return nom === "" || nom === "france" || nom === "fr";
}

// L'adresse telle qu'on l'écrit sur une enveloppe (norme NF Z10-011) : raison
// sociale, lignes d'adresse, code postal et localité en capitales, puis le
// pays en capitales s'il n'est pas la France
export function adressePostale(client: Client) {
  const lignes = (client.adresses ?? [])
    .map((ligne) => ligne.trim())
    .filter(Boolean);
  const localite = [
    client.codePostal?.trim(),
    client.ville?.trim().toLocaleUpperCase("fr-FR"),
  ]
    .filter(Boolean)
    .join(" ");
  if (localite) lignes.push(localite);
  const pays = client.pays?.trim();
  if (pays && !estFrance(pays)) lignes.push(pays.toLocaleUpperCase("fr-FR"));
  // Sans adresse, la raison sociale seule ne fait pas une adresse
  if (lignes.length === 0) return [];
  const societe = client.nomSociete?.trim();
  return societe ? [societe, ...lignes] : lignes;
}

// « 75011 Paris », ou « 1000 Bruxelles, Belgique » ; null si rien n'est connu
export function localite(client: Client) {
  const ville = [client.codePostal?.trim(), client.ville?.trim()]
    .filter(Boolean)
    .join(" ");
  const pays = client.pays?.trim();
  if (pays && !estFrance(pays)) return ville ? `${ville}, ${pays}` : pays;
  return ville || null;
}

const SEPARATEURS_TELEPHONE = /[\s.\-()]/g;

// « 0123456789 » → « 01 23 45 67 89 » ; les autres formats restent tels quels
export function telephoneLisible(numero: string) {
  const compact = numero.replace(SEPARATEURS_TELEPHONE, "");
  if (/^0\d{9}$/.test(compact)) return compact.replace(/(\d{2})(?=\d)/g, "$1 ");
  if (/^\+33\d{9}$/.test(compact)) {
    return `+33 ${compact.slice(3, 4)} ${compact.slice(4).replace(/(\d{2})(?=\d)/g, "$1 ")}`;
  }
  return numero.trim();
}

export function lienTelephone(numero: string) {
  return `tel:${numero.replace(/[^\d+]/g, "")}`;
}

function telephoneValide(numero: string) {
  return /^\+?\d{6,15}$/.test(numero.replace(SEPARATEURS_TELEPHONE, ""));
}

// Dates à l'heure de Paris : le serveur et le navigateur écrivent la même
const MOIS_ANNEE = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "Europe/Paris",
});
const DATE_COMPLETE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Paris",
});

export function moisAnnee(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : MOIS_ANNEE.format(date);
}

export function dateComplete(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : DATE_COMPLETE.format(date);
}

export function pluriel(
  nombre: number,
  singulier: string,
  plurielForme = `${singulier}s`,
) {
  return `${nombre.toLocaleString("fr-FR")} ${nombre > 1 ? plurielForme : singulier}`;
}

// --- Saisie ---

export type SaisieClient = {
  numeroClient: string;
  // Modifiable seulement à l'invitation : c'est l'identifiant de connexion
  email: string;
  nomSociete: string;
  // Toujours au moins une ligne, éventuellement vide
  adresses: string[];
  codePostal: string;
  ville: string;
  pays: string;
  telephone: string;
  portable: string;
  note: string;
  ford: boolean;
};

export type ChampVerifie =
  | "numeroClient"
  | "email"
  | "telephone"
  | "portable"
  | "codePostal";
export type ErreursSaisie = Partial<Record<ChampVerifie, string>>;

// L'ordre des champs dans le formulaire : le focus va à la première erreur
export const ORDRE_CHAMPS: ChampVerifie[] = [
  "numeroClient",
  "email",
  "telephone",
  "portable",
  "codePostal",
];

// Raison sociale, lignes d'adresse, code postal et ville tiennent sur six
// lignes au plus (norme NF Z10-011) : quatre lignes d'adresse
export const LIGNES_ADRESSE_MAX = 4;

export function saisieVierge(): SaisieClient {
  return {
    numeroClient: "",
    email: "",
    nomSociete: "",
    adresses: [""],
    codePostal: "",
    ville: "",
    pays: "France",
    telephone: "",
    portable: "",
    note: "",
    ford: false,
  };
}

export function saisieDepuisClient(client: Client): SaisieClient {
  const adresses = (client.adresses ?? []).filter(
    (ligne) => ligne.trim() !== "",
  );
  return {
    numeroClient: client.numeroClient,
    email: client.email,
    nomSociete: client.nomSociete ?? "",
    adresses: adresses.length > 0 ? adresses : [""],
    codePostal: client.codePostal ?? "",
    ville: client.ville ?? "",
    pays: client.pays ?? "",
    telephone: client.telephone ?? "",
    portable: client.portable ?? "",
    note: client.note ?? "",
    ford: aAccesFord(client),
  };
}

// Une ligne de texte sans espaces superflus
function surUneLigne(texte: string) {
  return texte.replace(/\s+/g, " ").trim();
}

// Ce qui sera enregistré : espaces superflus et lignes vides retirés
export function nettoyer(saisie: SaisieClient) {
  return {
    numeroClient: surUneLigne(saisie.numeroClient),
    email: saisie.email.trim().toLowerCase(),
    nomSociete: surUneLigne(saisie.nomSociete),
    adresses: saisie.adresses.map(surUneLigne).filter(Boolean),
    codePostal: estFrance(saisie.pays)
      ? saisie.codePostal.replace(/\s/g, "")
      : surUneLigne(saisie.codePostal),
    ville: surUneLigne(saisie.ville),
    pays: surUneLigne(saisie.pays),
    telephone: saisie.telephone.trim(),
    portable: saisie.portable.trim(),
    note: saisie.note.trim(),
    ford: saisie.ford,
  };
}

export type SaisieNettoyee = ReturnType<typeof nettoyer>;

// Deux saisies qui donneraient le même enregistrement ont la même empreinte
export function empreinte(saisie: SaisieClient) {
  return JSON.stringify(nettoyer(saisie));
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Contexte = {
  clients: readonly Client[];
  // La fiche modifiée ; null pour une invitation
  client: Client | null;
  // La saisie de départ : un champ resté tel quel n'est pas revérifié (une
  // ancienne valeur hors format ne doit pas bloquer une autre modification)
  initiale: SaisieClient;
};

export type Analyse =
  | { ok: true; donnees: SaisieNettoyee }
  | { ok: false; erreurs: ErreursSaisie };

export function analyserSaisie(
  saisie: SaisieClient,
  contexte: Contexte,
): Analyse {
  const { client, initiale } = contexte;
  const donnees = nettoyer(saisie);
  const depart = nettoyer(initiale);
  const change = (champ: ChampVerifie) =>
    client === null || donnees[champ] !== depart[champ];
  const erreurs: ErreursSaisie = {};

  if (!donnees.numeroClient) {
    erreurs.numeroClient = "Saisissez le numéro client.";
  } else {
    const doublon = erreurDoublon("numeroClient", saisie, contexte);
    if (doublon) erreurs.numeroClient = doublon;
  }

  if (client === null) {
    if (!donnees.email) {
      erreurs.email = "Saisissez l'adresse e-mail du client.";
    } else if (!EMAIL.test(donnees.email)) {
      erreurs.email =
        "Saisissez une adresse e-mail complète, par exemple contact@societe.fr.";
    } else {
      const doublon = erreurDoublon("email", saisie, contexte);
      if (doublon) erreurs.email = doublon;
    }
  }

  for (const champ of ["telephone", "portable"] as const) {
    if (donnees[champ] && change(champ) && !telephoneValide(donnees[champ])) {
      erreurs[champ] =
        "Saisissez un numéro complet, par exemple 01 23 45 67 89.";
    }
  }

  const codePostalVerifie =
    change("codePostal") || estFrance(donnees.pays) !== estFrance(depart.pays);
  if (
    donnees.codePostal &&
    codePostalVerifie &&
    estFrance(donnees.pays) &&
    !/^\d{5}$/.test(donnees.codePostal)
  ) {
    erreurs.codePostal = "Un code postal français compte 5 chiffres.";
  }

  return Object.keys(erreurs).length > 0
    ? { ok: false, erreurs }
    : { ok: true, donnees };
}

// Un numéro client ou une adresse e-mail déjà pris par un autre client ;
// signalé dès que l'on quitte le champ, sans attendre l'envoi
export function erreurDoublon(
  champ: "numeroClient" | "email",
  saisie: SaisieClient,
  contexte: Contexte,
) {
  const { clients, client, initiale } = contexte;
  const autres = clients.filter((autre) => autre.id !== client?.id);
  if (champ === "numeroClient") {
    const numero = saisie.numeroClient.trim().toLocaleLowerCase("fr-FR");
    // Un numéro resté tel quel n'est pas revérifié
    if (
      !numero ||
      (client !== null &&
        numero === initiale.numeroClient.trim().toLocaleLowerCase("fr-FR"))
    ) {
      return undefined;
    }
    const doublon = autres.find(
      (autre) =>
        autre.numeroClient.trim().toLocaleLowerCase("fr-FR") === numero,
    );
    return doublon
      ? `Ce numéro est déjà celui de ${nomAffiche(doublon)}.`
      : undefined;
  }
  // L'adresse e-mail ne se choisit qu'à l'invitation
  const email = saisie.email.trim().toLowerCase();
  if (client !== null || !EMAIL.test(email)) return undefined;
  const doublon = autres.find(
    (autre) => autre.email.trim().toLowerCase() === email,
  );
  return doublon
    ? `Cette adresse est déjà celle de ${nomAffiche(doublon)}.`
    : undefined;
}

// --- Données envoyées aux server actions ---

// Typées par les actions elles-mêmes : le moindre écart avec leur signature
// est signalé à la compilation
type DonneesInvitation = Parameters<typeof inviterClient>[0];
type DonneesModification = Parameters<typeof modifierClient>[1];

export function donneesInvitation(donnees: SaisieNettoyee): DonneesInvitation {
  return {
    numeroClient: donnees.numeroClient,
    email: donnees.email,
    nomSociete: donnees.nomSociete,
    adresses: donnees.adresses,
    codePostal: donnees.codePostal,
    ville: donnees.ville,
    pays: donnees.pays,
    telephone: donnees.telephone,
    portable: donnees.portable,
    note: donnees.note,
    typesClient: donnees.ford ? [FORD] : [],
  };
}

// La fiche entière est renvoyée, même pour suspendre ou réactiver le compte
export function donneesModification(
  client: Client,
  donnees: SaisieNettoyee,
  actif: boolean = client.actif,
): DonneesModification {
  const autresTypes = (client.typesClient ?? []).filter(
    (type) => type !== FORD,
  );
  return {
    numeroClient: donnees.numeroClient,
    nomSociete: donnees.nomSociete,
    adresses: donnees.adresses,
    codePostal: donnees.codePostal,
    ville: donnees.ville,
    pays: donnees.pays,
    telephone: donnees.telephone,
    portable: donnees.portable,
    note: donnees.note,
    typesClient: donnees.ford ? [...autresTypes, FORD] : autresTypes,
    actif,
  };
}
