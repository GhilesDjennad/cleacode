import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FicheBadgeClient } from "@/components/catalogue-badges/FicheBadgeClient";
import type { Badge } from "@/lib/types/badge";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function FicheBadgePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("badges")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  const badge: Badge = {
    id: data.id,
    marque: data.marque,
    popularite: data.popularite ?? undefined,
    frequence: data.frequence ?? undefined,
    couleur: data.couleur ?? undefined,
    copieInfo: data.copie_info ?? undefined,
    prix: data.prix,
  };

  return <FicheBadgeClient badge={badge} />;
}
