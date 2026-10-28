import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { LigneCommande } from "@/lib/types/commande";
import { DELAI_GRACE_JUSTIFICATIFS_HEURES } from "@/lib/conservation";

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

  // 1. Tous les chemins référencés par une commande, peu importe son statut
  const { data: commandes } = await supabaseAdmin
    .from("commandes")
    .select("lignes");

  const cheminsReferences = new Set<string>();
  for (const commande of commandes ?? []) {
    for (const ligne of commande.lignes as LigneCommande[]) {
      if (ligne.type === "cle" && ligne.justificatifs) {
        if (ligne.justificatifs.fichierCartePath) {
          cheminsReferences.add(ligne.justificatifs.fichierCartePath);
        }
        if (ligne.justificatifs.fichiersPaths) {
          Object.values(ligne.justificatifs.fichiersPaths).forEach((c) =>
            cheminsReferences.add(c),
          );
        }
      }
    }
  }

  // 2. Tous les fichiers actuellement dans le bucket
  const { data: fichiers, error } = await supabaseAdmin.storage
    .from("justificatifs-temporaires")
    .list();

  if (error || !fichiers) {
    console.error("Erreur listage bucket justificatifs:", error);
    return NextResponse.json({ error: "Erreur listage." }, { status: 500 });
  }

  const maintenant = Date.now();
  const cheminsASupprimer = fichiers
    .filter((f) => {
      if (cheminsReferences.has(f.name)) return false;
      const dateCreation = new Date(
        f.created_at ?? f.updated_at ?? 0,
      ).getTime();
      const ageHeures = (maintenant - dateCreation) / (1000 * 60 * 60);
      return ageHeures > DELAI_GRACE_JUSTIFICATIFS_HEURES;
    })
    .map((f) => f.name);

  if (cheminsASupprimer.length > 0) {
    const { error: erreurSuppression } = await supabaseAdmin.storage
      .from("justificatifs-temporaires")
      .remove(cheminsASupprimer);

    if (erreurSuppression) {
      console.error(
        "Erreur suppression fichiers orphelins:",
        erreurSuppression,
      );
      return NextResponse.json(
        { error: "Erreur suppression." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({
    supprimes: cheminsASupprimer.length,
    total: fichiers.length,
  });
}
