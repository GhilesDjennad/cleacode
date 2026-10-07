import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MapPin, Phone, Printer, Mail, type LucideIcon } from "lucide-react";

type InfoItem = {
  icon: LucideIcon;
  label: string;
  value: string;
  href: string;
  externe?: boolean;
};

const adresse = "98 Bv. Richard Lenoir, 75011 Paris";

const infoItems: InfoItem[] = [
  {
    icon: MapPin,
    label: "Adresse",
    value: adresse,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`,
    externe: true,
  },
  {
    icon: Phone,
    label: "Téléphone",
    value: "01 47 00 30 18",
    href: "tel:+33147003018",
  },
  {
    icon: Printer,
    label: "Fax",
    value: "01 47 00 27 42",
    href: "tel:+33147002742",
  },
  {
    icon: Mail,
    label: "Email",
    value: "contact@cleacode.com",
    href: "mailto:contact@cleacode.com",
  },
];

export function ContactInfo() {
  return (
    <Card className="h-full shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">Nos coordonnées</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {infoItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={item.label}>
              <a
                href={item.href}
                target={item.externe ? "_blank" : undefined}
                rel={item.externe ? "noopener noreferrer" : undefined}
                className="group -mx-2 flex items-start gap-3 rounded-md p-2 transition-colors hover:bg-muted/60"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 transition-colors duration-300 group-hover:bg-primary/15">
                  <Icon className="size-5 text-primary transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium">{item.value}</p>
                </div>
              </a>
              {index < infoItems.length - 1 && <Separator className="my-1" />}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
