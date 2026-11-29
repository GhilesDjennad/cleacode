import { DELAI_REFUS_AUTOMATIQUE_JOURS } from "@/lib/devis/delais";

// Les étapes d'une demande de devis, telles que le client les suit sur la
// page du devis : demande → devis → paiement → clé prête. Les statuts
// « refusee » et « remboursee » ferment la demande en dehors de ce chemin.

export type EtatEtape = "faite" | "en-cours" | "a-venir";

export type Etape = {
  libelle: string;
  etat: EtatEtape;
  // Date déjà connue, au format court (« 12 nov. »)
  date?: string;
};

// Rang de l'étape en cours. 4 : toutes les étapes sont faites.
const RANG_EN_COURS: Record<string, number> = {
  nouvelle: 1,
  devis_envoye: 2,
  payee: 3,
  prete: 4,
};

// Le libellé de chaque étape change avec son état
const LIBELLES: Record<EtatEtape, string>[] = [
  {
    faite: "Demande envoyée",
    "en-cours": "Demande envoyée",
    "a-venir": "Demande",
  },
  {
    faite: "Devis reçu",
    "en-cours": "Devis en préparation",
    "a-venir": "Devis",
  },
  {
    faite: "Paiement reçu",
    "en-cours": "Paiement attendu",
    "a-venir": "Paiement",
  },
  {
    faite: "Clé prête",
    "en-cours": "Clé en fabrication",
    "a-venir": "Clé prête",
  },
];

// Le serveur tourne en UTC : les dates s'affichent à l'heure de Paris.
const DATE_COURTE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});
const DATE_AVEC_JOUR = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Europe/Paris",
});

const JOUR_MS = 24 * 60 * 60 * 1000;

// Les étapes du chemin, ou null pour une demande close (refusée, remboursée,
// statut inconnu) : la frise n'aurait plus de sens.
export function etapesDuDevis(
  statut: string,
  dates: { demande: string | null; devis: string | null },
): Etape[] | null {
  const rangEnCours = RANG_EN_COURS[statut];
  if (rangEnCours === undefined) return null;

  // Seules la demande et l'envoi du devis sont datés dans la base
  const datesConnues = [dates.demande, dates.devis];
  return LIBELLES.map((libelles, rang) => {
    const etat: EtatEtape =
      rang < rangEnCours
        ? "faite"
        : rang === rangEnCours
          ? "en-cours"
          : "a-venir";
    const iso = etat === "faite" ? datesConnues[rang] : null;
    return {
      libelle: libelles[etat],
      etat,
      date: iso ? DATE_COURTE.format(new Date(iso)) : undefined,
    };
  });
}

// Dernier jour pour payer (« vendredi 28 novembre ») : passé ce délai, le
// devis est considéré comme refusé. Null si le délai est déjà dépassé (la
// tâche qui clôt les devis n'est pas encore passée) : une date passée
// contredirait le bouton de paiement.
export function dateLimitePaiement(devisEnvoyeLe: string | null) {
  if (!devisEnvoyeLe) return null;
  const limite =
    Date.parse(devisEnvoyeLe) + DELAI_REFUS_AUTOMATIQUE_JOURS * JOUR_MS;
  if (Number.isNaN(limite) || limite < Date.now()) return null;
  return DATE_AVEC_JOUR.format(new Date(limite));
}
