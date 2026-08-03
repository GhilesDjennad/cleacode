import {
  DoorOpen,
  Warehouse,
  ParkingCircle,
  Blinds,
  Nfc,
  Settings2,
} from "lucide-react";

type Automatisme = {
  label: string;
  icon: typeof DoorOpen;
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
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-center text-2xl font-bold sm:text-3xl">
        Tous types d&apos;automatismes et de badges
      </h2>
      <div className="flex flex-wrap justify-center gap-3">
        {automatismes.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="inline-flex items-center gap-2 rounded-full border bg-background px-5 py-2.5 text-sm font-medium"
            >
              <Icon className="size-4 text-primary" />
              {item.label}
            </div>
          );
        })}
      </div>
    </section>
  );
}
