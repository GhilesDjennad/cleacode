import { CartFordProvider } from "@/lib/ford/CartFordContext";
import { HeaderFord } from "@/components/ford/HeaderFord";
import { Toaster } from "@/components/ui/sonner";

export default function CatalogueFordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartFordProvider>
      <div className="flex min-h-full flex-col">
        <HeaderFord />
        {children}
      </div>
      <Toaster />
    </CartFordProvider>
  );
}
