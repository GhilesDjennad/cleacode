import { KeyRound, ChevronDown } from "lucide-react";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
        {/* Texte */}
        <div className="flex flex-col gap-6 text-center md:text-left">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Reproduction de clés, serrurerie et télécommandes à Paris
          </h1>
          <p className="text-lg text-muted-foreground">
            Clés, serrures et télécommandes : une équipe réactive et
            expérimentée, avec un décodage sous 72h et des expéditions le jour
            même.
          </p>
        </div>
        {/* Placeholder visuel */}
        <div className="flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5">
          <KeyRound className="size-32 text-primary/40" />
        </div>
      </div>

      {/* Indicateur de scroll */}
      <div className="mt-16 flex flex-col items-center gap-2 text-sm text-muted-foreground">
        <span>Scrollez pour voir nos services</span>
        <div className="flex flex-col items-center -space-y-3">
          <ChevronDown
            className="size-5 animate-bounce"
            style={{ animationDelay: "0ms" }}
          />
          <ChevronDown
            className="size-5 animate-bounce"
            style={{ animationDelay: "150ms" }}
          />
          <ChevronDown
            className="size-5 animate-bounce"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      </div>
    </section>
  );
}
