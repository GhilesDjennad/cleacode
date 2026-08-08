import { CartFordProvider } from "@/lib/ford/CartFordContext";
import { HeaderFord } from "@/components/ford/HeaderFord";
import { FooterFord } from "@/components/ford/FooterFord";
import { Toaster } from "@/components/ui/sonner";

export default function CatalogueFordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartFordProvider>
      <div className="flex min-h-screen flex-col">
        <HeaderFord />
        <div className="flex flex-1 flex-col">{children}</div>
        <FooterFord />
      </div>
      <Toaster />
    </CartFordProvider>
  );
}
