import { trierCles } from "@/lib/admin/filtresCatalogueFord";
import type { CleFordAdmin } from "@/lib/admin/reglesCatalogueFord";
import { gererErreurChargement } from "@/lib/chargement";
import { createClient } from "@/lib/supabase/server";

const CONTEXTE = "Catalogue FORD";

const COLONNES = "id, reference_cleacode, references_ford, titre, prix, image";

// Supabase renvoie au plus 1000 lignes par requête : le catalogue est lu par
// tranches, pour qu'aucune clé ne manque le jour où il les dépasse
const TRANCHE = 1000;

type RangeeLue = {
  id: string;
  reference_cleacode: string;
  references_ford: string[] | null;
  titre: string | null;
  prix: number;
  image: string | null;
};

// Toutes les clés, par référence Cleacode
export async function chargerCatalogueFord(): Promise<CleFordAdmin[]> {
  const supabase = await createClient();
  const rangees: RangeeLue[] = [];
  for (let debut = 0; ; debut += TRANCHE) {
    const { data, error } = await supabase
      .from("cles_ford")
      .select(COLONNES)
      .order("reference_cleacode")
      .order("id")
      .range(debut, debut + TRANCHE - 1);
    if (error) gererErreurChargement(error, CONTEXTE);
    const tranche: RangeeLue[] = data ?? [];
    rangees.push(...tranche);
    if (tranche.length < TRANCHE) return trierCles(rangees.map(versCle));
  }
}

function versCle(rangee: RangeeLue): CleFordAdmin {
  return {
    id: String(rangee.id),
    reference: rangee.reference_cleacode,
    titre: rangee.titre?.trim() || null,
    referencesFord: (rangee.references_ford ?? [])
      .map((reference) => reference.trim())
      .filter(Boolean),
    prix: Number(rangee.prix),
    image: rangee.image?.trim() || null,
  };
}
