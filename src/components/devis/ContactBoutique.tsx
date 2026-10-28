import { CONTACT_BOUTIQUE } from "@/lib/boutique";

type ContactBoutiqueProps = {
  question: string;
};

export function ContactBoutique({ question }: ContactBoutiqueProps) {
  return (
    <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
      <p>{question}</p>
      <p className="flex flex-wrap justify-center gap-x-4">
        <a
          href={`tel:${CONTACT_BOUTIQUE.telephone}`}
          className="py-1 font-medium text-foreground underline underline-offset-2"
        >
          {CONTACT_BOUTIQUE.telephoneAffiche}
        </a>
        <a
          href={`mailto:${CONTACT_BOUTIQUE.email}`}
          className="py-1 font-medium text-foreground underline underline-offset-2"
        >
          {CONTACT_BOUTIQUE.email}
        </a>
      </p>
    </div>
  );
}
