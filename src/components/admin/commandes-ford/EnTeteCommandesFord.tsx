import type { ReactNode } from "react";

// Le titre de la page, partagé avec loading.tsx : il s'affiche dès le premier
// instant, seul ce qui vient de la base attend
export function EnTeteCommandesFord({ action }: { action: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="max-w-2xl min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Commandes FORD
        </h1>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Les commandes passées par vos clients pro dans le catalogue FORD.
          Elles sont facturées chaque mois, une facture par client.
        </p>
      </div>
      {action}
    </header>
  );
}
