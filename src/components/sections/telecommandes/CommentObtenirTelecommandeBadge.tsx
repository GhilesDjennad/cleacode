import { Navigation, Phone } from "lucide-react";
import { Bande } from "@/components/commun/Bande";
import { LienBouton } from "@/components/commun/LienBouton";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { cn } from "@/lib/utils";

const { adresse, telephone, telephoneAffiche } = CONTACT_BOUTIQUE;

// Itinéraire Google Maps depuis la position du visiteur : l'application s'ouvre
// directement sur mobile. Même lien que la section contact de l'accueil.
const URL_ITINERAIRE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Cleacode, ${adresse}`)}`;

type Etape = { titre: string; detail: string };

// Il n'y a qu'une chose à apporter, l'original : ce qui manque au visiteur,
// c'est le déroulé, de la boutique jusqu'au portail.
const ETAPES: Etape[] = [
  {
    titre: "Apportez votre télécommande ou votre badge",
    detail: "En état de marche : la copie se fait à partir de l'original.",
  },
  {
    titre: "Validez le devis",
    detail:
      "Nous vérifions d'abord que la copie est possible, puis nous vous annonçons son prix.",
  },
  {
    titre: "Récupérez votre copie",
    detail:
      "Elle fonctionne aussitôt, sauf pour une télécommande à code tournant : il faut alors l'enregistrer sur le récepteur de votre portail ou de votre garage.",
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
// Ordre du code = ordre de lecture sur mobile : le titre, les étapes, puis la
// visite. Dès lg, la visite passe sous le titre et les étapes à droite.
export function CommentObtenirTelecommandeBadge() {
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
          Comment obtenir votre télécommande ou votre badge
        </h2>
        <p className="mt-4 max-w-xl text-lg text-pretty text-primary-foreground/85">
          Le devis et la reproduction se font à la boutique. Un doute sur votre
          modèle&nbsp;? Appelez avant de venir.
        </p>
      </div>

      <EtapesVisite />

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

        {/* Le numéro reste écrit sur ordinateur : on le compose sur son
            téléphone, ou une application d'appel s'ouvre. */}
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

function EtapesVisite() {
  return (
    <div className="rounded-2xl bg-card p-6 text-card-foreground shadow-xl sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
      <h3 className="text-lg font-semibold">En trois étapes</h3>
      <ol role="list" className="mt-6 space-y-6">
        {ETAPES.map(({ titre, detail }, rang) => (
          <li key={titre} className="relative flex gap-4">
            {/* Trait vers la pastille suivante, avec 8 px d'air de chaque côté */}
            {rang < ETAPES.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-10 -bottom-4 left-4 w-px -translate-x-1/2 bg-border"
              />
            )}
            {/* Le numéro est déjà annoncé par la liste ordonnée */}
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary tabular-nums"
            >
              {rang + 1}
            </span>
            {/* pt-1 : la première ligne s'aligne sur le centre de la pastille */}
            <div className="pt-1">
              <p className="font-medium text-balance">{titre}</p>
              <p className="mt-1 text-sm text-pretty text-muted-foreground">
                {detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
