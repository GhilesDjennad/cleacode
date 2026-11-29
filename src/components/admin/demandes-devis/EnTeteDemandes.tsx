import type { ReactNode } from "react";

// Le titre de la page, partagé avec loading.tsx : il s'affiche dès le premier
// instant, seul ce qui vient de la base attend
export function EnTeteDemandes({ action }: { action: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Demandes de devis
        </h1>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Le client envoie deux photos de sa clé&nbsp;: chiffrez la copie, puis
          préparez-la une fois le devis payé.
        </p>
      </div>
      {action}
    </header>
  );
}
