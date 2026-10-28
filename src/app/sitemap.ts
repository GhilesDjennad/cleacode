import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();

  const { data: cles } = await supabase
    .from("cles_brevetees")
    .select("reference");

  const pagesClesBrevetees: MetadataRoute.Sitemap = (cles ?? []).map((cle) => ({
    url: `${BASE_URL}/cles-brevetees/catalogue/${cle.reference}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    { url: BASE_URL, changeFrequency: "monthly", priority: 1 },
    {
      url: `${BASE_URL}/cles-brevetees`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/cles-brevetees/catalogue`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/cle-classique`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/auto-moto/reproduction-cles`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/reproduction-telecommandes`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/mentions-legales`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/cgv`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/confidentialite`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...pagesClesBrevetees,
  ];
}
