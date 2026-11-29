import Image from "next/image";
import { Menu } from "lucide-react";
import { BanniereAnnonceVue } from "@/components/layout/BanniereAnnonceVue";
import { cn } from "@/lib/utils";

type Props = {
  // Le message tel qu'il sera enregistré (espaces normalisés)
  message: string;
  enLigne: boolean;
  modifie: boolean;
};

// Le vrai bandeau du site, au-dessus d'un en-tête simplifié, en deux tailles
export function ApercuBandeau({ message, enLigne, modifie }: Props) {
  const legende =
    message === ""
      ? "Écrivez un message pour voir le bandeau."
      : enLigne && !modifie
        ? "Ce que voient vos visiteurs en ce moment, en haut de chaque page."
        : enLigne
          ? "Ce que verront vos visiteurs après la mise à jour."
          : "Ce que verront vos visiteurs une fois l'annonce publiée.";

  return (
    <section
      aria-labelledby="titre-apercu"
      className="rounded-xl border bg-card p-5 shadow-sm @lg/annonce:p-6"
    >
      <h2 id="titre-apercu" className="font-semibold">
        Aperçu
      </h2>
      <p className="mt-1 text-sm text-pretty text-muted-foreground">
        {legende}
      </p>
      {/* Maquette : rien à lire ni à cliquer dedans (le texte est dans le
          champ). Quand l'aperçu est étroit, le cadre « ordinateur » ferait
          doublon avec le cadre mobile : seul ce dernier reste. */}
      <div inert className="@container/apercu mt-5 flex flex-col gap-5">
        <Cadre
          taille="Sur ordinateur"
          message={message}
          className="hidden @md/apercu:flex"
        />
        <Cadre taille="Sur mobile" message={message} mobile />
      </div>
    </section>
  );
}

type PropsCadre = {
  taille: string;
  message: string;
  mobile?: boolean;
  className?: string;
};

function Cadre({ taille, message, mobile = false, className }: PropsCadre) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <p className="text-xs font-medium text-muted-foreground">{taille}</p>
      <div
        className={cn(
          "overflow-hidden rounded-lg border bg-background",
          mobile && "w-full max-w-90",
        )}
      >
        {message ? (
          <BanniereAnnonceVue message={message} />
        ) : (
          <p className="border-b border-dashed border-input px-3 py-2 text-center text-xs text-muted-foreground">
            Le bandeau apparaîtra ici
          </p>
        )}
        <div className="flex items-center justify-between gap-3 border-b bg-card px-3 py-2.5">
          <Image
            src="/images/logo_cleacode_no_background.svg"
            alt=""
            width={200}
            height={44}
            className="h-5 w-auto"
          />
          {mobile ? (
            <Menu className="size-4 text-muted-foreground" aria-hidden="true" />
          ) : (
            <span className="flex gap-2">
              <span className="h-1.5 w-10 rounded-full bg-muted" />
              <span className="h-1.5 w-12 rounded-full bg-muted" />
              <span className="h-1.5 w-9 rounded-full bg-muted" />
              <span className="h-1.5 w-11 rounded-full bg-muted" />
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2 p-3">
          <span className="h-2 w-2/3 rounded-full bg-muted" />
          <span className="h-2 w-1/2 rounded-full bg-muted" />
          <span className="h-2 w-3/5 rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}
