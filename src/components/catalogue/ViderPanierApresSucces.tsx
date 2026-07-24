"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/lib/catalogue/CartContext";

export function ViderPanierApresSucces() {
  const { vider } = useCart();
  const dejaVide = useRef(false);

  useEffect(() => {
    if (!dejaVide.current) {
      vider();
      dejaVide.current = true;
    }
  }, [vider]);

  return null;
}
