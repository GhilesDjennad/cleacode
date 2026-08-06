import { CartFordProvider } from "@/lib/ford/CartFordContext";
import { HeaderFord } from "@/components/ford/HeaderFord";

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
    </CartFordProvider>
  );
}
