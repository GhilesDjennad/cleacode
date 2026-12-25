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
const JOURS_COURTS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const JOURS_OUVRES = new Set([1, 2, 3, 4, 5]);
const HEURE_OUVERTURE = 8;
const HEURE_FERMETURE = 18;

export const LIBELLE_HORAIRES = `Lun-Ven, ${HEURE_OUVERTURE}h à ${HEURE_FERMETURE}h`;

const formateur = new Intl.DateTimeFormat("en-US", {
  timeZone: FUSEAU,
  weekday: "short",
  hour: "numeric",
  hourCycle: "h23",
});

export type Statut = {
  ouvert: boolean;
  // « ferme à 18 h », « ouvre à 8 h », « ouvre demain à 8 h », « ouvre lundi à 8 h »
  prochain: string;
};

// L'état de la boutique à l'instant donné, selon l'heure de Paris, quel que
// soit le fuseau horaire du visiteur.
export function statutBoutique(date: Date = new Date()): Statut {
  const parties = formateur.formatToParts(date);
  const jour = JOURS_COURTS.indexOf(
    parties.find((p) => p.type === "weekday")?.value ?? "",
  );
  const heure = Number(parties.find((p) => p.type === "hour")?.value ?? "0");

  if (JOURS_OUVRES.has(jour) && heure < HEURE_FERMETURE) {
    return heure < HEURE_OUVERTURE
      ? { ouvert: false, prochain: `ouvre à ${HEURE_OUVERTURE}\u00a0h` }
      : { ouvert: true, prochain: `ferme à ${HEURE_FERMETURE}\u00a0h` };
  }

  // Fermé jusqu'au prochain jour ouvré
  let dans = 1;
  while (!JOURS_OUVRES.has((jour + dans) % 7)) dans += 1;
  const quand = dans === 1 ? "demain" : JOURS[(jour + dans) % 7];
  return {
    ouvert: false,
    prochain: `ouvre ${quand} à ${HEURE_OUVERTURE}\u00a0h`,
  };
}
