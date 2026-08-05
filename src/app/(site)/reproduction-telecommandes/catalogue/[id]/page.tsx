import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FicheTelecommandeClient } from "@/components/catalogue-telecommandes/FicheTelecommandeClient";
import type { Telecommande } from "@/lib/types/telecommande";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function FicheTelecommandePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("telecommandes")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  const telecommande: Telecommande = {
    id: data.id,
    marque: data.marque,
    original: data.original,
    frequenceMhz: data.frequence_mhz ?? undefined,
    nombreBoutons: data.nombre_boutons ?? undefined,
    prix: data.prix,
  };

  return <FicheTelecommandeClient telecommande={telecommande} />;
}
