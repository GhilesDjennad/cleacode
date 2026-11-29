import Image from "next/image";
import { Phone } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

type TypeCle = {
  titre: string;
  // Comment la reconnaître, avec ce que le visiteur a sous les yeux
  repere: string;
  // Ce que la boutique fait pour la reproduire, à la suite de « Reproduction : »
  travail: string;
  image: string;
};

const TYPES_CLES: TypeCle[] = [
  {
    titre: "Clé de voiture sans puce",
    repere:
      "Une lame en métal, sans électronique. On la trouve surtout sur les voitures anciennes.",
    travail: "la lame est taillée d'après votre clé.",
    image: "/images/services/repro-cles-auto/car-keys.jpg",
  },
  {
    titre: "Clé de voiture à puce",
    repere:
      "Une puce cachée dans la tête de la clé dialogue avec l'antidémarrage : sans elle, le moteur ne démarre pas.",
    travail:
      "la lame est taillée, puis la puce est programmée pour être reconnue par le véhicule.",
    image: "/images/services/repro-cles-auto/cle-puce-auto.jpg",
  },
  {
    titre: "Clé de moto ou de scooter",
    repere: "Pour deux-roues, tous types de contacteurs, avec ou sans puce.",
    travail: "la lame, puis la puce s'il y en a une, comme pour une voiture.",
    image: "/images/services/repro-cles-auto/moto-keys.jpg",
  },
];

const soulignement =
  "rounded-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Composant serveur : aucun JavaScript.
export function ServicesClesAutoMoto() {
  return (
    <Bande fond="page" titreId="types-cles-titre">
      <div className="max-w-2xl">
        <h2
          id="types-cles-titre"
          className="text-2xl font-bold text-balance sm:text-3xl"
        >
          Les clés que nous reproduisons
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">
          La reproduction n&apos;est pas la même selon que la clé a une puce ou
          non.
        </p>
      </div>

      {/* Dès md, chaque carte reprend les 4 rangées de la liste (photo, titre,
          repère, reproduction) : les titres et les traits s'alignent d'une
          carte à l'autre, quelle que soit la longueur des textes. */}
      <ul
        role="list"
        className="mt-8 grid gap-4 sm:gap-6 md:mt-10 md:grid-cols-3 md:grid-rows-[repeat(4,auto)] md:gap-y-0"
      >
        {TYPES_CLES.map(({ titre, repere, travail, image }) => (
          <li
            key={titre}
            className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm md:row-span-4 md:grid md:grid-rows-subgrid"
          >
            {/* Photo décorative (alt vide) : le titre dit déjà de quelle clé il s'agit. */}
            <div className="relative aspect-21/9 bg-muted md:aspect-3/2">
              <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 768px) 24rem, 100vw"
                className="object-cover"
              />
            </div>
            <h3 className="px-5 pt-5 text-lg font-semibold text-balance sm:px-6 sm:pt-6">
              {titre}
            </h3>
            <p className="px-5 pt-2 text-sm text-pretty text-muted-foreground sm:px-6">
              {repere}
            </p>
            <p className="mx-5 mt-4 border-t pt-4 pb-5 text-sm text-pretty sm:mx-6 sm:pb-6">
              <span className="font-medium">Reproduction&nbsp;:</span> {travail}
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-8 flex max-w-3xl gap-3 text-sm text-pretty text-muted-foreground">
        <Phone
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        <span>
          Vous ne savez pas si votre clé a une puce&nbsp;? Sur une voiture
          d&apos;après 1998, c&apos;est très probable&nbsp;:
          l&apos;antidémarrage est obligatoire sur les voitures neuves depuis.
          Dans le doute, appelez&nbsp;le&nbsp;
          <a
            href={`tel:${telephone}`}
            className={cn(soulignement, "whitespace-nowrap tabular-nums")}
          >
            {telephoneAffiche}
          </a>{" "}
          avant de venir avec le véhicule.
        </span>
      </p>
    </Bande>
  );
}
