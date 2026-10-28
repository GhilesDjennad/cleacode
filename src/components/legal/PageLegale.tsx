import type { ReactNode } from "react";

type PageLegaleProps = {
  titre: string;
  miseAJour?: string;
  children: ReactNode;
};

type SectionLegaleProps = {
  titre: string;
  children: ReactNode;
};

export function PageLegale({ titre, miseAJour, children }: PageLegaleProps) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight">{titre}</h1>
      {miseAJour && (
        <p className="mt-2 text-sm text-muted-foreground">
          Dernière mise à jour : {miseAJour}
        </p>
      )}
      <div className="mt-8 flex flex-col gap-8">{children}</div>
    </main>
  );
}

export function SectionLegale({ titre, children }: SectionLegaleProps) {
  return (
    <section className="flex flex-col gap-3 text-sm leading-relaxed">
      <h2 className="text-lg font-semibold">{titre}</h2>
      {children}
    </section>
  );
}
