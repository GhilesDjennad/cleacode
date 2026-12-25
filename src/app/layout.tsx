import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MotionProvider } from "@/components/commun/MotionProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cleacode - Reproduction de clés, serrurerie & télécommandes",
  description:
    "Cleacode, spécialiste de la reproduction de clés, serrurerie et télécommandes à Paris 11e. Décodage rapide, clés brevetées, dépannage et pose de serrures.",
  // Aperçu d'un lien partagé (WhatsApp, Messages…). Le titre et la description
  // sont ceux de chaque page, l'image est opengraph-image.png. L'adresse du site
  // y est obligatoire : sans la variable, Next.js prend celle de Vercel.
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL,
  openGraph: { type: "website", locale: "fr_FR", siteName: "Cleacode" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <MotionProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
