import { trierCles } from "@/lib/admin/filtresCatalogue";
import {
  estPrerequis,
  lireType,
  type AttestationProposee,
  type CleAdmin,
} from "@/lib/admin/reglesCatalogue";
import { listerAttestations } from "@/lib/attestations/actions";
import { gererErreurChargement } from "@/lib/chargement";
import { createClient } from "@/lib/supabase/server";

const CONTEXTE = "Catalogue des clés brevetées";

const COLONNES =
  "reference, marque_principale, marque_alternative, modele, type, prix, prix_pro, delai_livraison, prerequis, supplement_sans_carte, designation, image, attestations";

// Supabase renvoie au plus 1000 lignes par requête : le catalogue est lu par
// tranches, pour qu'aucune clé ne manque le jour où il les dépasse
const TRANCHE = 1000;

type RangeeLue = {
  reference: string;
  marque_principale: string;
  marque_alternative: string | null;
  modele: string;
  type: string | null;
  prix: number;
  prix_pro: number | null;
  delai_livraison: string | null;
  prerequis: string[] | null;
  supplement_sans_carte: number | null;
  designation: string[] | null;
  image: string | null;
  attestations: string[] | null;
};

export type Catalogue = {
  cles: CleAdmin[];
  // null : la liste n'a pas pu être lue (les attestations des clés sont alors
  // affichées sans pouvoir être modifiées)
  attestations: AttestationProposee[] | null;
};

export async function chargerCatalogue(): Promise<Catalogue> {
  const [rangees, attestations] = await Promise.all([
    lireCles(),
    lireAttestations(),
  ]);
  // Une attestation supprimée depuis n'est plus proposée par la fiche : elle
  // disparaît aussi d'ici, et de la clé au prochain enregistrement
  const connues = attestations
    ? new Set(attestations.map((attestation) => attestation.id))
    : null;
  const cles = rangees.map((rangee) => versCle(rangee, connues));
  return { cles: trierCles(cles), attestations };
}

async function lireCles() {
  const supabase = await createClient();
  const rangees: RangeeLue[] = [];
  for (let debut = 0; ; debut += TRANCHE) {
    const { data, error } = await supabase
      .from("cles_brevetees")
      .select(COLONNES)
      .order("reference")
      .range(debut, debut + TRANCHE - 1);
    if (error) gererErreurChargement(error, CONTEXTE);
    const tranche: RangeeLue[] = data ?? [];
    rangees.push(...tranche);
    if (tranche.length < TRANCHE) return rangees;
  }
}

async function lireAttestations(): Promise<AttestationProposee[] | null> {
  try {
    const liste = await listerAttestations();
    if (!liste.success) {
      console.error(
        `${CONTEXTE} – attestations : la liste n'a pas pu être lue.`,
      );
      return null;
    }
    return liste.attestations
      .map((attestation) => ({ id: attestation.id, nom: attestation.nom }))
      .sort((a, b) =>
        a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }),
      );
  } catch (erreur) {
    console.error(`${CONTEXTE} – attestations :`, erreur);
    return null;
  }
}

function versCle(
  rangee: RangeeLue,
  attestationsConnues: Set<string> | null,
): CleAdmin {
  const attestations = rangee.attestations ?? [];
  return {
    reference: rangee.reference,
    marquePrincipale: rangee.marque_principale,
    marqueAlternative: rangee.marque_alternative || null,
    modele: rangee.modele,
    type: lireType(rangee.type),
    prix: Number(rangee.prix),
    prixPro: rangee.prix_pro === null ? null : Number(rangee.prix_pro),
    delaiLivraison: rangee.delai_livraison || null,
    prerequis: (rangee.prerequis ?? []).filter(estPrerequis),
    supplementSansCarte:
      rangee.supplement_sans_carte === null
        ? null
        : Number(rangee.supplement_sans_carte),
    designation: rangee.designation ?? [],
    image: rangee.image || null,
    attestations: attestationsConnues
      ? attestations.filter((id) => attestationsConnues.has(id))
      : attestations,
  };
}
