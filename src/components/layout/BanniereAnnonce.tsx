import { createClient } from "@/lib/supabase/server";
import { TriangleAlert } from "lucide-react";

export async function BanniereAnnonce() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("annonce_site")
    .select("actif, message")
    .eq("id", 1)
    .single();

  if (!data?.actif || !data.message) return null;

  return (
    <div
      className="w-full py-1"
      style={{
        background:
          "repeating-linear-gradient(45deg, #facc15, #facc15 20px, #111827 20px, #111827 40px)",
      }}
    >
      <div className="mx-auto flex max-w-6xl items-start justify-center gap-2 bg-gray-900 px-4 py-2 text-center text-sm font-bold text-white">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-400" />
        <span className="max-w-3xl">{data.message}</span>
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-400" />
      </div>
    </div>
  );
}
