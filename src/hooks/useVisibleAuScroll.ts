"use client";

import { useEffect, useRef, useState } from "react";

export function useVisibleAuScroll<T extends HTMLElement>(delai = 0) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => {
            setTimeout(() => setVisible(true), delai);
          });
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delai]);

  return { ref, visible };
}
