import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { genererUrlPhotoDevis } from "@/lib/devis/actions";

// « Ouvrir l'original » : le lien signé d'une photo ne dure qu'une minute. On
// en crée un neuf à chaque clic, puis on y envoie le navigateur.
// genererUrlPhotoDevis vérifie que c'est bien un admin qui demande.
export async function GET(requete: NextRequest) {
  const chemin = requete.nextUrl.searchParams.get("chemin");
  const resultat = chemin
    ? await genererUrlPhotoDevis(chemin)
    : { success: false as const };

  if (!resultat.success) {
    return new Response("Cette photo est introuvable.", { status: 404 });
  }
  redirect(resultat.url);
}
