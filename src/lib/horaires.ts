const FUSEAU = "Europe/Paris";
const JOURS_OUVRES = new Set(["Mon", "Tue", "Wed", "Thu", "Fri"]);
const HEURE_OUVERTURE = 8;
const HEURE_FERMETURE = 18;

export const LIBELLE_HORAIRES = `Lun-Ven, ${HEURE_OUVERTURE}h à ${HEURE_FERMETURE}h`;

const formateur = new Intl.DateTimeFormat("en-US", {
  timeZone: FUSEAU,
  weekday: "short",
  hour: "numeric",
  hourCycle: "h23",
});

// Indique si la boutique est ouverte à l'instant donné, selon l'heure de Paris,
// quel que soit le fuseau horaire du visiteur.
export function estOuvert(date: Date = new Date()): boolean {
  const parties = formateur.formatToParts(date);
  const jour = parties.find((p) => p.type === "weekday")?.value ?? "";
  const heure = Number(parties.find((p) => p.type === "hour")?.value ?? "0");
  return (
    JOURS_OUVRES.has(jour) &&
    heure >= HEURE_OUVERTURE &&
    heure < HEURE_FERMETURE
  );
}
