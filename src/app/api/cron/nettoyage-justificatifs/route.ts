import { NextResponse } from "next/server";
import {
  BUCKET_JUSTIFICATIFS,
  cheminsJustificatifs,
} from "@/lib/commandes/justificatifs";
import { DELAI_GRACE_JUSTIFICATIFS_HEURES } from "@/lib/conservation";
import { createAdminClient } from "@/lib/supabase/admin";

type ClientAdmin = ReturnType<typeof createAdminClient>;

// Supabase renvoie au plus 1000 lignes ou fichiers par requête : tout est lu
// par tranches. Une commande oubliée, et ses justificatifs seraient supprimés.
const TRANCHE = 1000;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("CRON_SECRET non défini : appel refusé.");
    return new Response("Non autorisé.", { status: 401 });
  }
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Non autorisé.", { status: 401 });
  }

  const supabaseAdmin = createAdminClient();

  try {
    const anciens = await listerFichiersAnciens(supabaseAdmin);
    const utilises = await lireCheminsUtilises(supabaseAdmin);
    const aSupprimer = anciens.filter((nom) => !utilises.has(nom));

    for (let debut = 0; debut < aSupprimer.length; debut += TRANCHE) {
      const { error } = await supabaseAdmin.storage
        .from(BUCKET_JUSTIFICATIFS)
        .remove(aSupprimer.slice(debut, debut + TRANCHE));
      if (error) throw error;
    }

    return NextResponse.json({ supprimes: aSupprimer.length });
  } catch (erreur) {
    // Une lecture ratée arrête tout : dans le doute, rien n'est supprimé
    console.error("Nettoyage des justificatifs interrompu:", erreur);
    return NextResponse.json({ error: "Nettoyage échoué." }, { status: 500 });
  }
}

// Les fichiers envoyés depuis plus longtemps que le délai de grâce
async function listerFichiersAnciens(supabase: ClientAdmin): Promise<string[]> {
  const limite = Date.now() - DELAI_GRACE_JUSTIFICATIFS_HEURES * 60 * 60 * 1000;
  const anciens: string[] = [];
  for (let debut = 0; ; debut += TRANCHE) {
    const { data, error } = await supabase.storage
      .from(BUCKET_JUSTIFICATIFS)
      .list("", {
        limit: TRANCHE,
        offset: debut,
        sortBy: { column: "name", order: "asc" },
      });
    if (error) throw error;
    for (const fichier of data) {
      // Sans date, on ne sait pas : le fichier reste
      if (fichier.created_at && Date.parse(fichier.created_at) < limite)
        anciens.push(fichier.name);
    }
    if (data.length < TRANCHE) return anciens;
  }
}

// Les fichiers joints à une commande, quel que soit son statut
async function lireCheminsUtilises(
  supabase: ClientAdmin,
): Promise<Set<string>> {
  const utilises = new Set<string>();
  for (let debut = 0; ; debut += TRANCHE) {
    const { data, error } = await supabase
      .from("commandes")
      .select("lignes")
      .order("id")
      .range(debut, debut + TRANCHE - 1);
    if (error) throw error;
    for (const commande of data) {
      for (const chemin of cheminsJustificatifs(commande.lignes))
        utilises.add(chemin);
    }
    if (data.length < TRANCHE) return utilises;
  }
}
