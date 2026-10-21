"use client";

import { useCallback, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

export function useCaptcha() {
  const [jeton, setJeton] = useState<string | null>(null);
  const ref = useRef<TurnstileInstance>(null);

  // Un jeton ne sert qu'une fois : après chaque tentative, on en demande un nouveau.
  const reinitialiser = useCallback(() => {
    setJeton(null);
    ref.current?.reset();
  }, []);

  const widget = (
    <div className="flex justify-center">
      <Turnstile
        ref={ref}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
        options={{ theme: "light" }}
        onSuccess={setJeton}
        onExpire={() => setJeton(null)}
        onError={() => setJeton(null)}
      />
    </div>
  );

  return { jeton, widget, reinitialiser };
}
