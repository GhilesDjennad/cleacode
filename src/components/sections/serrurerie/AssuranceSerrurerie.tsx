import { ShieldCheck } from "lucide-react";

export function AssuranceSerrurerie() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <ShieldCheck className="size-10 text-primary" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Des serrures agréées par les assurances
        </h2>
        <p className="text-muted-foreground">
          En cas de sinistre, votre assurance peut exiger que vos serrures
          respectent certaines normes de sécurité. Cleacode installe
          exclusivement du matériel professionnel reconnu, conforme aux
          exigences des principales compagnies d&apos;assurance.
        </p>
      </div>
    </section>
  );
}
