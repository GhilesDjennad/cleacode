import {
  Car,
  IdCard,
  KeyRound,
  Navigation,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { LienBouton } from "@/components/commun/LienBouton";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { adresse, telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

// Itinéraire Google Maps depuis la position du visiteur : l'application s'ouvre
// directement sur mobile. Même lien que la section contact de l'accueil.
const URL_ITINERAIRE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Cleacode, ${adresse}`)}`;

type Element = { icone: LucideIcon; titre: string; raison: string };

// Chaque élément avec sa raison : on oublie moins ce dont on comprend l'utilité,
// et un oubli coûte un aller-retour avec le véhicule.
const A_APPORTER: Element[] = [
  {
    icone: Car,
    titre: "Le véhicule",
    raison:
      "La nouvelle clé y est essayée, et sa puce programmée s'il y en a une.",
  },
  {
    icone: IdCard,
    titre: "La carte grise",
    raison: "Elle prouve que le véhicule est à vous.",
  },
  {
    icone: KeyRound,
    titre: "Toutes ses clés en état de marche",
    raison:
      "Sur certains véhicules, une clé absente pendant la programmation cesse de fonctionner.",
  },
];

// Anneau blanc décalé sur le bleu : visible autour des boutons comme sur le fond.
const focusSurBleu =
  "focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// Même retour au survol et au clic que les autres boutons du site, coupé si
// l'utilisateur a demandé moins d'animations.
const pression =
  "motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]";

// La variante « outline » du site est un bouton blanc : sur le bleu, simple contour.
const contourSurBleu =
  "border-primary-foreground/50 bg-transparent text-primary-foreground shadow-none hover:bg-primary-foreground/10 hover:text-primary-foreground";

// Composant serveur, sauf le statut d'ouverture, calculé dans le navigateur.
// Ordre du code = ordre de lecture sur mobile : le titre, ce qu'il faut apporter,
// puis la visite. Dès lg, la visite passe sous le titre et la liste à droite.
export function CommentObtenirClesAutoMoto() {
  return (
    <Bande
      fond="marque"
      id="comment-obtenir"
      titreId="comment-obtenir-titre"
      className="grid gap-8 sm:gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-x-16 lg:gap-y-10"
    >
      <div className="lg:self-end">
        <h2
          id="comment-obtenir-titre"
          className="text-3xl font-bold tracking-tight text-balance sm:text-4xl"
        >
          Comment obtenir votre clé
        </h2>
        <p className="mt-4 max-w-xl text-lg text-pretty text-primary-foreground/85">
          Le devis et la reproduction se font à la boutique. Un doute sur votre
          modèle&nbsp;? Appelez avant de venir.
        </p>
      </div>

      <ListeAApporter />

      <div className="lg:col-start-1 lg:self-start">
        <dl className="grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-primary-foreground/70">La boutique</dt>
            <dd className="mt-1 font-medium">
              {adresse.split(", ").map((ligne) => (
                <span key={ligne} className="block">
                  {ligne}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-primary-foreground/70">En ce moment</dt>
            {/* Statut calculé dans le navigateur : sa hauteur est réservée. */}
            <dd className="mt-1.5 min-h-7">
              <StatutOuverture prochain />
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <LienBouton
            href={URL_ITINERAIRE}
            variant="secondary"
            size="lg"
            className={cn(
              "h-12 gap-2 px-6 text-base has-data-[icon=inline-start]:pl-5",
              focusSurBleu,
              pression,
            )}
          >
            <Navigation aria-hidden="true" data-icon="inline-start" />
            Itinéraire
          </LienBouton>
          <LienBouton
            href={`tel:${telephone}`}
            variant="outline"
            size="lg"
            className={cn(
              "h-12 gap-2 px-6 text-base has-data-[icon=inline-start]:pl-5",
              contourSurBleu,
              focusSurBleu,
              pression,
            )}
          >
            <Phone aria-hidden="true" data-icon="inline-start" />
            <span>
              Appeler le{" "}
              <span className="whitespace-nowrap tabular-nums">
                {telephoneAffiche}
              </span>
            </span>
          </LienBouton>
        </div>
      </div>
    </Bande>
  );
}

function ListeAApporter() {
  return (
    <div className="rounded-2xl bg-card p-6 text-card-foreground shadow-xl sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
      <h3 className="text-lg font-semibold">Ce qu&apos;il faut apporter</h3>
      <ul role="list" className="mt-2 divide-y">
        {A_APPORTER.map(({ icone: Icone, titre, raison }) => (
          <li key={titre} className="flex gap-4 py-4 last:pb-0">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
            >
              <Icone className="size-5" />
            </span>
            {/* pt-2 : la première ligne s'aligne sur le centre du rond */}
            <span className="pt-2">
              <span className="block font-medium text-balance">{titre}</span>
              <span className="mt-1 block text-sm text-pretty text-muted-foreground">
                {raison}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
