import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="relative flex min-h-[85vh] items-center overflow-hidden">
      {/* Vidéo de fond */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src="/videos/hero-atelier.mp4"
        poster="/videos/hero-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
      />

      {/* Panneau de texte, tiers gauche */}
      <div className="absolute left-4 right-4 top-1/2 z-10 -translate-y-1/2 sm:left-8 sm:right-auto sm:w-full sm:max-w-sm lg:left-16">
        {" "}
        <div className="flex flex-col gap-4 rounded-2xl bg-black/55 p-6 backdrop-blur-sm sm:p-8">
          <Badge className="w-fit gap-1.5 border-white/20 bg-white/10 text-white">
            <span className="size-1.5 animate-pulse rounded-full bg-green-400" />
            Ouvert du lundi au vendredi · 8h - 18h
          </Badge>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Reproduction de clés et télécommandes
          </h1>

          <p className="text-base text-white/85 sm:text-lg">
            Clés brevetées, clés auto/moto et télécommandes : à votre service,
            avec soin et sans détour.
          </p>
        </div>
      </div>

      {/* Indicateur de scroll — icône souris, discrète */}
      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <div className="flex h-9 w-6 items-start justify-center rounded-full border-2 border-white/70 p-1.5">
          <div className="h-1.5 w-1 animate-scroll-dot rounded-full bg-white/90" />
        </div>
      </div>
    </section>
  );
}
