// Périodes de l'accueil de l'administration : lecture de l'adresse
// (?periode=…&debut=…&fin=…), bornes calculées à l'heure de Paris, période
// de comparaison et libellés.

export type CodePeriode =
  | "semaine"
  | "mois"
  | "annee"
  | "tout"
  | "personnalisee";

export const PERIODE_PAR_DEFAUT: CodePeriode = "mois";

// Les onglets ; « Dates » (personnalisee) a son propre bouton
export const ONGLETS_PERIODE: { code: CodePeriode; libelle: string }[] = [
  { code: "semaine", libelle: "Semaine" },
  { code: "mois", libelle: "Mois" },
  { code: "annee", libelle: "Année" },
  { code: "tout", libelle: "Tout" },
];

// Un jour du calendrier, sans heure (mois de 1 à 12)
type Jour = { annee: number; mois: number; jour: number };

// Début compris, fin exclue
type Intervalle = { debut: Date; fin: Date };

export type Periode = {
  code: CodePeriode;
  // null : depuis le début
  debut: Date | null;
  fin: Date;
  // La même durée juste avant, pour comparer (aucune pour « Tout »)
  precedente: Intervalle | null;
  // « Du 1er au 24 novembre 2026 »
  libelle: string;
  // « la période du 1er au 24 octobre »
  comparaison: string | null;
  // Valeurs de départ du formulaire « Dates » (AAAA-MM-JJ)
  saisie: { debut: string; fin: string };
  aujourdhui: string;
};

type Parametres = Record<string, string | string[] | undefined>;

export function lirePeriode(parametres: Parametres, maintenant: Date): Periode {
  const ici = heureParis(maintenant);
  const code = premiereValeur(parametres.periode);

  if (code === "personnalisee") {
    const choisie = periodeChoisie(
      lireJour(premiereValeur(parametres.debut)),
      lireJour(premiereValeur(parametres.fin)),
      ici.jour,
    );
    // Dates absentes ou invalides : le mois en cours, comme sans paramètre
    if (choisie) return choisie;
  }
  if (code === "semaine") return semaineEnCours(ici, maintenant);
  if (code === "annee") return anneeEnCours(ici, maintenant);
  if (code === "tout") {
    return {
      code: "tout",
      debut: null,
      fin: maintenant,
      precedente: null,
      libelle: "Depuis le début",
      comparaison: null,
      saisie: { debut: "", fin: versSaisie(ici.jour) },
      aujourdhui: versSaisie(ici.jour),
    };
  }
  return moisEnCours(ici, maintenant);
}

// --- Périodes en cours : du premier jour jusqu'à maintenant, comparées à
// la période précédente jusqu'au même moment ---

function semaineEnCours(ici: HeureParis, maintenant: Date): Periode {
  const lundi = ajouterJours(ici.jour, 1 - ici.jourSemaine);
  const memeJour = ajouterJours(ici.jour, -7);
  return periodeEnCours("semaine", ici, maintenant, lundi, {
    premier: ajouterJours(lundi, -7),
    dernier: memeJour,
    fin: memeMoment(memeJour, ici),
  });
}

function moisEnCours(ici: HeureParis, maintenant: Date): Periode {
  const { annee, mois, jour } = ici.jour;
  const premier: Jour = { annee, mois, jour: 1 };
  const avant =
    mois === 1 ? { annee: annee - 1, mois: 12 } : { annee, mois: mois - 1 };
  const dernierJourAvant = joursDansMois(avant.annee, avant.mois);
  // Le 31 mars, le mois précédent n'a pas de 31 : on le prend en entier
  const tronque = jour > dernierJourAvant;
  const dernier: Jour = { ...avant, jour: Math.min(jour, dernierJourAvant) };
  return periodeEnCours("mois", ici, maintenant, premier, {
    premier: { ...avant, jour: 1 },
    dernier,
    fin: tronque ? instantParis(premier) : memeMoment(dernier, ici),
  });
}

function anneeEnCours(ici: HeureParis, maintenant: Date): Periode {
  const { annee, mois, jour } = ici.jour;
  const dernierJourAvant = joursDansMois(annee - 1, mois);
  // Un 29 février : l'année précédente s'arrête à la fin de février
  const tronque = jour > dernierJourAvant;
  const dernier: Jour = {
    annee: annee - 1,
    mois,
    jour: Math.min(jour, dernierJourAvant),
  };
  return periodeEnCours(
    "annee",
    ici,
    maintenant,
    { annee, mois: 1, jour: 1 },
    {
      premier: { annee: annee - 1, mois: 1, jour: 1 },
      dernier,
      fin: tronque
        ? instantParis(ajouterJours(dernier, 1))
        : memeMoment(dernier, ici),
    },
  );
}

function periodeEnCours(
  code: CodePeriode,
  ici: HeureParis,
  maintenant: Date,
  premier: Jour,
  avant: { premier: Jour; dernier: Jour; fin: Date },
): Periode {
  return {
    code,
    debut: instantParis(premier),
    fin: maintenant,
    precedente: { debut: instantParis(avant.premier), fin: avant.fin },
    libelle: libelleJours(premier, ici.jour),
    comparaison: phraseComparaison(
      avant.premier,
      avant.dernier,
      ici.jour.annee,
    ),
    saisie: { debut: versSaisie(premier), fin: versSaisie(ici.jour) },
    aujourdhui: versSaisie(ici.jour),
  };
}

// --- Dates choisies : jours entiers, comparés au même nombre de jours juste
// avant ---

function periodeChoisie(
  debut: Jour | null,
  fin: Jour | null,
  aujourdhui: Jour,
): Periode | null {
  if (!debut || !fin) return null;
  // Dates inversées dans l'adresse : on les remet dans l'ordre
  const [premier, dernier] =
    ecartJours(debut, fin) < 0 ? [fin, debut] : [debut, fin];
  const duree = ecartJours(premier, dernier) + 1;
  const premierAvant = ajouterJours(premier, -duree);
  const dernierAvant = ajouterJours(premier, -1);
  return {
    code: "personnalisee",
    debut: instantParis(premier),
    fin: instantParis(ajouterJours(dernier, 1)),
    precedente: {
      debut: instantParis(premierAvant),
      fin: instantParis(premier),
    },
    libelle: libelleJours(premier, dernier),
    comparaison: phraseComparaison(premierAvant, dernierAvant, dernier.annee),
    saisie: { debut: versSaisie(premier), fin: versSaisie(dernier) },
    aujourdhui: versSaisie(aujourdhui),
  };
}

// --- Heure de Paris ---

type HeureParis = {
  jour: Jour;
  heure: number;
  minute: number;
  seconde: number;
  milli: number;
  // 1 = lundi … 7 = dimanche
  jourSemaine: number;
};

const LECTEUR_PARIS = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Paris",
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
  weekday: "short",
});

const NUMEROS_JOURS: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
};

function heureParis(instant: Date): HeureParis {
  const parties: Record<string, string> = {};
  for (const { type, value } of LECTEUR_PARIS.formatToParts(instant))
    parties[type] = value;
  return {
    jour: {
      annee: Number(parties.year),
      mois: Number(parties.month),
      jour: Number(parties.day),
    },
    heure: Number(parties.hour),
    minute: Number(parties.minute),
    seconde: Number(parties.second),
    milli: instant.getUTCMilliseconds(),
    jourSemaine: NUMEROS_JOURS[parties.weekday ?? ""] ?? 1,
  };
}

// L'instant où il est cette heure-là à Paris. Le décalage avec UTC (1 h
// l'hiver, 2 h l'été) dépend de l'instant cherché : deux passes suffisent.
function instantParis(
  jour: Jour,
  heure = 0,
  minute = 0,
  seconde = 0,
  milli = 0,
): Date {
  const voulu = Date.UTC(
    jour.annee,
    jour.mois - 1,
    jour.jour,
    heure,
    minute,
    seconde,
    milli,
  );
  const essai = voulu - decalageParis(voulu);
  return new Date(voulu - decalageParis(essai));
}

function decalageParis(instant: number) {
  const ici = heureParis(new Date(instant));
  const { annee, mois, jour } = ici.jour;
  return (
    Date.UTC(
      annee,
      mois - 1,
      jour,
      ici.heure,
      ici.minute,
      ici.seconde,
      ici.milli,
    ) - instant
  );
}

// Ce jour-là, à l'heure qu'il est maintenant
function memeMoment(jour: Jour, ici: HeureParis) {
  return instantParis(jour, ici.heure, ici.minute, ici.seconde, ici.milli);
}

// --- Calendrier ---

function ajouterJours(jour: Jour, nombre: number): Jour {
  const date = new Date(
    Date.UTC(jour.annee, jour.mois - 1, jour.jour + nombre),
  );
  return {
    annee: date.getUTCFullYear(),
    mois: date.getUTCMonth() + 1,
    jour: date.getUTCDate(),
  };
}

function joursDansMois(annee: number, mois: number) {
  return new Date(Date.UTC(annee, mois, 0)).getUTCDate();
}

function ecartJours(de: Jour, a: Jour) {
  const jourUtc = (j: Jour) => Date.UTC(j.annee, j.mois - 1, j.jour);
  return Math.round((jourUtc(a) - jourUtc(de)) / 86_400_000);
}

function premiereValeur(valeur: string | string[] | undefined) {
  return Array.isArray(valeur) ? valeur[0] : valeur;
}

// « 2026-11-24 » → jour, ou null si la date n'existe pas
function lireJour(texte: string | undefined): Jour | null {
  const morceaux = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texte ?? "");
  if (!morceaux) return null;
  const jour = {
    annee: Number(morceaux[1]),
    mois: Number(morceaux[2]),
    jour: Number(morceaux[3]),
  };
  const valide =
    jour.annee >= 2000 &&
    jour.annee <= 2100 &&
    jour.mois >= 1 &&
    jour.mois <= 12 &&
    jour.jour >= 1 &&
    jour.jour <= joursDansMois(jour.annee, jour.mois);
  return valide ? jour : null;
}

function versSaisie({ annee, mois, jour }: Jour) {
  return `${annee}-${String(mois).padStart(2, "0")}-${String(jour).padStart(2, "0")}`;
}

// --- Libellés ---

const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

const numeroJour = (jour: Jour) =>
  jour.jour === 1 ? "1er" : String(jour.jour);

function dateEnLettres(jour: Jour, avecAnnee: boolean) {
  return `${numeroJour(jour)}\u00a0${MOIS[jour.mois - 1]}${avecAnnee ? ` ${jour.annee}` : ""}`;
}

// « 1er au 24 novembre 2026 », « 28 octobre au 3 novembre 2026 »,
// « 28 décembre 2025 au 3 janvier 2026 »
function plage(premier: Jour, dernier: Jour, avecAnnee: boolean) {
  if (premier.annee !== dernier.annee) {
    return `${dateEnLettres(premier, true)} au ${dateEnLettres(dernier, true)}`;
  }
  const debut =
    premier.mois === dernier.mois
      ? numeroJour(premier)
      : dateEnLettres(premier, false);
  return `${debut} au ${dateEnLettres(dernier, avecAnnee)}`;
}

function libelleJours(premier: Jour, dernier: Jour) {
  return ecartJours(premier, dernier) === 0
    ? `Le ${dateEnLettres(premier, true)}`
    : `Du ${plage(premier, dernier, true)}`;
}

// L'année n'est rappelée que si elle diffère de celle de la période affichée
function phraseComparaison(
  premier: Jour,
  dernier: Jour,
  anneeAffichee: number,
) {
  const avecAnnee =
    premier.annee !== anneeAffichee || dernier.annee !== anneeAffichee;
  return ecartJours(premier, dernier) === 0
    ? `la journée du ${dateEnLettres(premier, avecAnnee)}`
    : `la période du ${plage(premier, dernier, avecAnnee)}`;
}

// --- Pour l'en-tête et les cartes « À traiter » ---

const DATE_DU_JOUR = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

// « Mardi 24 novembre 2026 »
export function dateDuJour(maintenant: Date) {
  const texte = DATE_DU_JOUR.format(maintenant);
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// « 12 h 56 »
export function heureEnLettres(maintenant: Date) {
  const { heure, minute } = heureParis(maintenant);
  return `${heure}\u00a0h\u00a0${String(minute).padStart(2, "0")}`;
}

const RELATIF = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

// « aujourd’hui », « hier », « avant-hier », « il y a 5 jours »
export function ilYA(instant: Date, maintenant: Date) {
  const jours = ecartJours(
    heureParis(instant).jour,
    heureParis(maintenant).jour,
  );
  return RELATIF.format(-Math.max(0, jours), "day");
}
