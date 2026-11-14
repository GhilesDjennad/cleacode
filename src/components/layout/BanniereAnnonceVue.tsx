import { TriangleAlert } from "lucide-react";

type BanniereAnnonceVueProps = {
  message: string;
};

// Affichage seul du bandeau : partagé par le site public et l'aperçu de l'admin.
// Le jaune des triangles est la seule couleur en dur (jaune « signal » sur fond sombre).
export function BanniereAnnonceVue({ message }: BanniereAnnonceVueProps) {
  return (
    <section
      aria-label="Annonce"
      className="w-full bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex max-w-6xl items-start justify-center gap-2 px-4 py-2 text-center text-sm font-bold">
        <TriangleAlert
          className="mt-0.5 size-4 shrink-0 text-[#facc15]"
          aria-hidden="true"
        />
        <span className="max-w-3xl">{message}</span>
        <TriangleAlert
          className="mt-0.5 size-4 shrink-0 text-[#facc15]"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
