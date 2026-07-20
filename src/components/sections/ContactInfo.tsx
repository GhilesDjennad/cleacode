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
    <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {infoItems.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardContent className="flex flex-col items-center gap-2 text-center">
              <Icon className="size-6 text-primary" />
              <p className="text-sm font-medium text-muted-foreground">
                {item.label}
              </p>
              <p className="font-semibold">{item.value}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
