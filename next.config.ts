import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.10.113", "192.168.1.67", "192.168.1.120"],
  experimental: {
    serverActions: {
      // Sans cette valeur, Next refuse tout envoi de plus de 1 Mo. On la place juste au-dessus
      // de notre plafond par fichier (4 Mo, voir src/lib/fichiers/limites.ts) : de 4 à 4,5 Mo,
      // c'est notre message clair qui répond. Au-delà, Vercel refuse de toute façon (4,5 Mo).
      bodySizeLimit: "4.5mb",
    },
  },
  images: {
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pbwprspcezxdfursuuit.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
