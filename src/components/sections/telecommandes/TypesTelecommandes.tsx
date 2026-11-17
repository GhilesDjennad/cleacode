import {
  Blinds,
  DoorOpen,
  Nfc,
  ParkingCircle,
  Settings2,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

type Automatisme = {
  label: string;
  icon: LucideIcon;
};

const automatismes: Automatisme[] = [
  { label: "Portails", icon: DoorOpen },
  { label: "Portes de garage", icon: Warehouse },
  { label: "Barrières de parking", icon: ParkingCircle },
  { label: "Volets roulants", icon: Blinds },
  { label: "Badges d'accès", icon: Nfc },
  { label: "Autres automatismes", icon: Settings2 },
];

export function TypesTelecommandes() {
  return (
    <section
      aria-labelledby="types-telecommandes-titre"
      className="bg-background"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2
            id="types-telecommandes-titre"
            className="text-2xl font-bold text-balance sm:text-3xl"
          >
            Tous types d&apos;automatismes et de badges
          </h2>
          <p className="text-pretty text-muted-foreground">
            Quel que soit votre équipement, on sait s&apos;en occuper.
          </p>
        </div>

        {/* Une seule liste pour tous les écrans : 2 colonnes sur mobile
            (icône au-dessus), 3 colonnes dès `sm`, icône à gauche dès `md`. */}
        <ul
          role="list"
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:mt-10"
        >
          {automatismes.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-4 text-center shadow-sm md:flex-row md:gap-4 md:p-5 md:text-left"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary md:size-12">
                <Icon className="size-5 md:size-6" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-balance md:text-base">
                {label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
