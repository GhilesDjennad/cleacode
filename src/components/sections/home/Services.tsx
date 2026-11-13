import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { services, type ServiceLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

// Le service mis en avant est repéré par son lien, pas par sa place dans la
// liste : si vous réordonnez `services`, la grande carte ne change pas.
const HREF_VEDETTE = "/cles-brevetees";

// Apparence commune aux deux sortes de cartes.
// Le contour de focus entoure toute la carte quand son lien est atteint au
// clavier : le lien n'a pas de contour à lui, il ne serait visible que sur le
// titre alors que toute la carte est cliquable.
const carte =
  "group/service relative rounded-2xl border bg-card shadow-sm transition-[border-color,box-shadow,background-color] hover:border-primary/30 hover:shadow-md active:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring";

// Lien étiré : le ::after couvre toute la carte (le parent est `relative`),
// donc un clic n'importe où ouvre la page, alors qu'il n'y a qu'un seul lien.
const lienEtire =
  "outline-none after:absolute after:inset-0 group-hover/service:underline group-hover/service:underline-offset-4";

function CarteVedette({ service }: { service: ServiceLink }) {
  return (
    <div className={cn(carte, "flex flex-col overflow-hidden")}>
      {/* Mobile : hauteur fixée par le format. Dès md : l'image prend toute la
          hauteur laissée par le texte, ce qui aligne le bas de cette carte sur
          celui de la colonne de droite. */}
      <div className="relative aspect-3/2 md:aspect-auto md:min-h-56 md:flex-1">
        <Image
          src={service.image}
          alt=""
          fill
          sizes="(min-width: 768px) 46vw, 100vw"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/service:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col gap-1.5 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-2xl font-bold text-balance">
            <Link href={service.href} className={lienEtire}>
              {service.label}
            </Link>
          </h3>
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform motion-safe:group-hover/service:translate-x-0.5"
          >
            <ArrowRight className="size-5" />
          </span>
        </div>
        <p className="text-pretty text-muted-foreground">
          {service.description}
        </p>
      </div>
    </div>
  );
}

function LigneService({ service }: { service: ServiceLink }) {
  return (
    <li className="md:flex-1">
      {/* Rayons concentriques : 18 px (rounded-2xl) = 10 px (rounded-lg) + 8 px (p-2) */}
      <div className={cn(carte, "flex h-full items-center gap-4 p-2 pr-4")}>
        <div className="relative size-24 shrink-0 overflow-hidden rounded-lg outline -outline-offset-1 outline-black/10 lg:size-32">
          <Image
            src={service.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 230px, 172px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold lg:text-lg">
            <Link href={service.href} className={lienEtire}>
              {service.label}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-pretty text-muted-foreground lg:text-base">
            {service.description}
          </p>
        </div>
        <ChevronRight
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-[color,translate] group-hover/service:text-primary motion-safe:group-hover/service:translate-x-0.5"
        />
      </div>
    </li>
  );
}

export function Services() {
  const vedette = services.find((s) => s.href === HREF_VEDETTE) ?? services[0];
  if (!vedette) return null;
  const autres = services.filter((s) => s !== vedette);

  return (
    <section
      id="services"
      aria-labelledby="services-titre"
      // scroll-mt : l'en-tête collant mesure 65 px sur mobile et environ 115 px
      // dès md. On le compense (moins le padding du haut de la section) pour que
      // le titre reste visible quand on arrive par le lien #services.
      className="mx-auto flex max-w-6xl scroll-mt-10 flex-col gap-6 px-4 py-12 sm:px-6 md:scroll-mt-18 md:gap-8 md:py-16 lg:px-8"
    >
      <h2
        id="services-titre"
        className="text-2xl font-bold text-balance sm:text-3xl"
      >
        Que souhaitez-vous faire reproduire&nbsp;?
      </h2>
      {/* Une colonne sur mobile. De md à lg : 40 % / 60 %, la liste a besoin de
          largeur pour garder les titres sur une ligne. Dès lg : 50 % / 50 %. */}
      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-cols-2">
        <CarteVedette service={vedette} />
        <ul className="flex flex-col gap-4">
          {autres.map((service) => (
            <LigneService key={service.href} service={service} />
          ))}
        </ul>
      </div>
    </section>
  );
}
