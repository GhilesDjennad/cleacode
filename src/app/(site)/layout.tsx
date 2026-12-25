import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlocCollant } from "@/components/layout/BlocCollant";
import { CartProvider } from "@/lib/catalogue/CartContext";
import { Toaster } from "@/components/ui/sonner";
import { BanniereAnnonce } from "@/components/layout/BanniereAnnonce";
import { FermetureProvider } from "@/components/layout/FermetureProvider";
import { lireFermeture } from "@/lib/annonce/lireAnnonce";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const fermeture = await lireFermeture();

  return (
    <CartProvider>
      <FermetureProvider fermeture={fermeture}>
        <div className="flex min-h-full flex-col">
          {/* La bannière et l'en-tête restent ensemble en haut de la fenêtre. */}
          <BlocCollant>
            <BanniereAnnonce />
            <Header />
          </BlocCollant>
          {/* Cible du lien d'évitement (Header). Vide : 0 px de haut, donc sans
            effet sur la mise en page ni sur les <main flex-1> des pages. */}
          <div id="contenu" />
          {children}
          <Footer />
        </div>
      </FermetureProvider>
      <Toaster />
    </CartProvider>
  );
}
