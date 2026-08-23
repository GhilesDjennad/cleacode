import { Card, CardContent } from "@/components/ui/card";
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
    <Card className="border-0 bg-primary shadow-md">
      <CardContent className="grid gap-6">
        {infoItems.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.label}
              href={item.href}
              target={item.externe ? "_blank" : undefined}
              rel={item.externe ? "noopener noreferrer" : undefined}
              className="group -m-2 flex items-start gap-3 rounded-md p-2 transition-colors hover:bg-primary-foreground/10"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15 transition-colors group-hover:bg-primary-foreground/25">
                <Icon className="size-5 text-primary-foreground transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
              </div>
              <div>
                <p className="text-xs text-primary-foreground/70">
                  {item.label}
                </p>
                <p className="text-sm font-medium text-primary-foreground">
                  {item.value}
                </p>
              </div>
            </a>
          );
        })}
      </CardContent>
    </Card>
  );
}
