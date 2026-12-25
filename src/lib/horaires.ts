const FUSEAU = "Europe/Paris";
// 0 = dimanche … 6 = samedi, comme Date.getDay()
const JOURS = [
  "dimanche",
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
];
const JOURS_OUVRES = new Set([1, 2, 3, 4, 5]);
const HEURE_OUVERTURE = 8;
const HEURE_FERMETURE = 18;

export const LIBELLE_HORAIRES = `Lun-Ven, ${HEURE_OUVERTURE}h à ${HEURE_FERMETURE}h`;

// Un jour s'écrit « 2026-08-10 » : deux jours se comparent alors comme du texte.
// La Suède écrit ses dates ainsi.
const lecteurJour = new Intl.DateTimeFormat("sv-SE", { timeZone: FUSEAU });
const lecteurHeure = new Intl.DateTimeFormat("en-US", {
  timeZone: FUSEAU,
  hour: "numeric",
  hourCycle: "h23",
});
const lecteurLettres = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
});

// Le jour qu'il est à Paris, quel que soit le fuseau horaire du visiteur
export function jourParis(date: Date = new Date()) {
  return lecteurJour.format(date);
}

const aMidi = (jour: string) => new Date(`${jour}T12:00:00Z`);

export function ajouterJours(jour: string, nombre: number) {
  const date = aMidi(jour);
  date.setUTCDate(date.getUTCDate() + nombre);
  return date.toISOString().slice(0, 10);
}

// « 20 août », « 1er janvier »
export function jourEnLettres(jour: string) {
  return lecteurLettres.format(aMidi(jour)).replace(/^1 /, "1er ");
}

// Fermeture annoncée : premier et dernier jours fermés
export type Fermeture = { du: string; au: string };

export type Statut = {
  ouvert: boolean;
  // « ferme à 18 h », « ouvre à 8 h », « ouvre demain à 8 h », « ouvre lundi à
  // 8 h », « ouvre le 21 août à 8 h »
  prochain: string;
  // Pendant une fermeture annoncée : « jusqu'au 20 août », « aujourd'hui »
  exception?: string;
};

// L'état de la boutique à l'instant donné, à l'heure de Paris
export function statutBoutique(
  date: Date = new Date(),
  fermeture: Fermeture | null = null,
): Statut {
  const jour = jourParis(date);
  const heure = Number(lecteurHeure.format(date));

  const enFermeture = (j: string) =>
    fermeture !== null && j >= fermeture.du && j <= fermeture.au;
  const estOuvre = (j: string) =>
    JOURS_OUVRES.has(aMidi(j).getUTCDay()) && !enFermeture(j);

  if (estOuvre(jour) && heure < HEURE_FERMETURE) {
    return heure < HEURE_OUVERTURE
      ? { ouvert: false, prochain: `ouvre à ${HEURE_OUVERTURE}\u00a0h` }
      : { ouvert: true, prochain: `ferme à ${HEURE_FERMETURE}\u00a0h` };
  }

  // Fermé jusqu'au prochain jour ouvré, après la fermeture annoncée s'il y en
  // a une
  const demain = ajouterJours(jour, 1);
  let retour = demain;
  while (!estOuvre(retour)) {
    retour = ajouterJours(
      fermeture && enFermeture(retour) ? fermeture.au : retour,
      1,
    );
  }

  let quand = `le ${jourEnLettres(retour)}`;
  if (retour === demain) quand = "demain";
  // Au-delà d'une semaine, « lundi » ne dirait pas lequel
  else if (retour < ajouterJours(jour, 7))
    quand = JOURS[aMidi(retour).getUTCDay()];

  const statut: Statut = {
    ouvert: false,
    prochain: `ouvre ${quand} à ${HEURE_OUVERTURE}\u00a0h`,
  };
  if (fermeture && enFermeture(jour)) {
    statut.exception =
      jour === fermeture.au
        ? "aujourd'hui"
        : `jusqu'au ${jourEnLettres(fermeture.au)}`;
  }
  return statut;
}
