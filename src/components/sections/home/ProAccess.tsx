import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Lock } from "lucide-react";

export function ProAccess() {
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <Lock className="size-10" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Vous êtes un professionnel ?
        </h2>
        <p className="max-w-2xl text-primary-foreground/90">
          Cleacode intervient en toute transparence avec ses partenaires
          professionnels. Contactez-nous au préalable afin d&apos;obtenir votre
          mot de passe d&apos;accès.
        </p>

        <Button
          render={<Link href="/acces-pro/login" />}
          variant="secondary"
          size="lg"
        >
          Accéder à l&apos;espace pro
        </Button>
      </div>
    </section>
  );
}
