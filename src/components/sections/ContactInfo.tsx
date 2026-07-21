import { MapPin, Phone, Printer, Mail, type LucideIcon } from "lucide-react";

type InfoItem = {
  icon: LucideIcon;
  label: string;
  value: string;
};

const infoItems: InfoItem[] = [
  {
    icon: MapPin,
    label: "Adresse",
    value: "98 Bv. Richard Lenoir, 75011 Paris",
  },
  { icon: Phone, label: "Téléphone", value: "01 47 00 30 18" },
  { icon: Printer, label: "Fax", value: "01 47 00 27 42" },
  { icon: Mail, label: "Email", value: "contact@cleacode.com" },
];

export function ContactInfo() {
  return (
    <div className="flex flex-col divide-y rounded-lg border">
      {infoItems.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.label} className="flex items-center gap-3 p-4">
            <Icon className="size-5 shrink-0 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-sm font-medium">{item.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
