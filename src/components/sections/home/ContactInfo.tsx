import { Card, CardContent } from "@/components/ui/card";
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
    <Card>
      <CardContent className="grid gap-6 sm:grid-cols-2">
        {infoItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Icon className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-sm font-medium">{item.value}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
