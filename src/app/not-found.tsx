import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page introuvable - Cleacode",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6 py-16 text-center">
      <Image
        src="https://pbwprspcezxdfursuuit.supabase.co/storage/v1/object/public/assets-public/logo_cleacode.png"
        alt="Cleacode"
        width={200}
        height={60}
        className="h-auto w-40"
        priority
      />

      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">
          Cette page n&apos;existe pas
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          La page que vous recherchez a peut-être été déplacée ou n&apos;a
          jamais existé.
        </p>
      </div>

      <Button render={<Link href="/" />}>Retour à l&apos;accueil</Button>
    </main>
  );
}
