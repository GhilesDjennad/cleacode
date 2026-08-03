import { Car, IdCard, KeyRound } from "lucide-react";

const elementsAApporter = [
  { icon: Car, label: "Votre véhicule" },
  { icon: IdCard, label: "La carte grise" },
  { icon: KeyRound, label: "Toutes les clés du véhicule en état de marche" },
];

export function CommentObtenirClesAutoMoto() {
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Comment obtenir votre clé
        </h2>
        <p className="max-w-xl text-primary-foreground/90">
          Les véhicules modernes utilisent des clés équipées de puces
          électroniques anti-démarrage. Cleacode dispose du matériel et de
          l&apos;expertise nécessaires pour reproduire et programmer ces clés, y
          compris sur les modèles les plus récents.
        </p>

        <div className="mt-4 grid gap-6 sm:grid-cols-3">
          {elementsAApporter.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex flex-col items-center gap-3"
              >
                <div className="flex size-14 items-center justify-center rounded-full bg-primary-foreground/10">
                  <Icon className="size-6" />
                </div>
                <p className="text-sm font-medium">{item.label}</p>
              </div>
            );
          })}
        </div>

        <p className="mt-2 text-sm text-primary-foreground/80">
          Rendez-vous directement en boutique avec ces éléments pour un devis et
          une reproduction rapide.
        </p>
      </div>
    </section>
  );
}
