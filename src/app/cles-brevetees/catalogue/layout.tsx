import { CartProvider } from "@/lib/catalogue/CartContext";

export default function CatalogueLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CartProvider>{children}</CartProvider>;
}
