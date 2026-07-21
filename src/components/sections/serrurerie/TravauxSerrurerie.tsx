import { CheckCircle2 } from "lucide-react";

const travaux = [
  "Ouverture de porte",
  "Remplacement de serrure",
  "Pose de serrures, barillets, verrous et cylindres (normes CNPP)",
  "Dépannage portes blindées et serrures multipoints",
  "Reproduction de clés",
];

export function TravauxSerrurerie() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">
        Nos travaux de serrurerie
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {travaux.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
