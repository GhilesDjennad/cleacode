import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartProvider } from "@/lib/catalogue/CartContext";
import { Toaster } from "@/components/ui/sonner";
import { BanniereAnnonce } from "@/components/layout/BanniereAnnonce";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="flex min-h-full flex-col">
        <BanniereAnnonce />
        <Header />
        {children}
        <Footer />
      </div>
      <Toaster />
    </CartProvider>
  );
}
