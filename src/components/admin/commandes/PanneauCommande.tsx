"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type ReactNode } from "react";
import {
  CircleAlert,
  ExternalLink,
  FileText,
  Hourglass,
  LoaderCircle,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  RotateCw,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { RemboursementCommande } from "@/components/admin/commandes/RemboursementCommande";
import { StatutCommande } from "@/components/admin/commandes/StatutCommande";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  dateComplete,
  formaterMontant,
  identiteLigne,
  montantRembourse,
  nombreArticles,
  pluriel,
  quand,
  quantitesRemboursees,
  referenceLigne,
} from "@/lib/admin/affichageCommandes";
import type { CommandeOuverte } from "@/lib/admin/commandes";
import { DOSSIER_ALTERNATIF } from "@/lib/catalogue/dossierAlternatif";
import {
  genererUrlJustificatif,
  marquerCommandePrete,
} from "@/lib/commandes/actions";
import { numeroCourt } from "@/lib/numeroCourt";
import type {
  Commande,
  LigneCommande,
  Remboursement,
} from "@/lib/types/commande";
import { cn } from "@/lib/utils";

const LIBELLES_DOCUMENTS: Record<string, string> = Object.fromEntries(
  DOSSIER_ALTERNATIF.map((document) => [document.id, document.label]),
);

type Props = {
  ouverte: CommandeOuverte;
  // La liste telle qu'elle était, sans la commande : où mène la fermeture
  adresseListe: string;
  maintenant: number;
};

// Le détail d'une commande, ouvert par l'adresse (?commande=…) : le bouton
// Retour le ferme, un rechargement le garde ouvert.
export function PanneauCommande({ ouverte, adresseListe, maintenant }: Props) {
  const router = useRouter();
  const [ouvert, setOuvert] = useState(true);
  const [, demarrer] = useTransition();

  // Le panneau se ferme tout de suite ; la liste, relue, arrive juste après
  function fermer() {
    setOuvert(false);
    demarrer(() => router.replace(adresseListe, { scroll: false }));
  }

  // Après « Marquer comme prête » : le layout est relu lui aussi, pour que la
  // pastille « à préparer » de la barre latérale perde cette commande
  function fermerApresMarquage() {
    setOuvert(false);
    demarrer(() => {
      router.replace(adresseListe, { scroll: false });
      router.refresh();
    });
  }

  return (
    <Sheet
      open={ouvert}
      onOpenChange={(ouvrir) => {
        if (!ouvrir) fermer();
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl data-[side=right]:lg:max-w-3xl"
      >
        {ouverte.etat === "trouvee" ? (
          <Detail
            commande={ouverte.commande}
            remboursements={ouverte.remboursements}
            maintenant={maintenant}
            onFermer={fermer}
            onMarquee={fermerApresMarquage}
          />
        ) : (
          <Indisponible erreur={ouverte.etat === "erreur"} onFermer={fermer} />
        )}
      </SheetContent>
    </Sheet>
  );
}

type PropsDetail = {
  commande: Commande;
  remboursements: Remboursement[];
  maintenant: number;
  onFermer: () => void;
  onMarquee: () => void;
};

function Detail({
  commande,
  remboursements,
  maintenant,
  onFermer,
  onMarquee,
}: PropsDetail) {
  const idArticles = useId();
  const dejaRembourses = quantitesRemboursees(remboursements);
  const resteARembourser = commande.lignes.some(
    (ligne) => (dejaRembourses[ligne.id] ?? 0) < ligne.quantite,
  );
  const peutMarquerPrete = commande.statut === "payee";
  const peutRembourser =
    (commande.statut === "payee" || commande.statut === "prete") &&
    resteARembourser;

  return (
    <>
      <SheetHeader className="gap-3 border-b px-5 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <SheetTitle className="truncate text-lg font-semibold">
              {commande.prenom} {commande.nom}
            </SheetTitle>
            <SheetDescription>
              Commande n° {numeroCourt(commande.id)} du{" "}
              {dateComplete(commande.createdAt)}
            </SheetDescription>
          </div>
          <BoutonFermer onFermer={onFermer} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <StatutCommande statut={commande.statut} />
          <span className="text-sm text-muted-foreground">
            {quand(commande.createdAt, maintenant)}
          </span>
        </div>
      </SheetHeader>

      <div className="@container/panneau min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-8 px-5 py-6 sm:px-6 @2xl/panneau:grid @2xl/panneau:grid-cols-5">
          {commande.statut === "en_attente" ? (
            <Remarque icone={Hourglass} className="@2xl/panneau:col-span-5">
              Le client n&apos;a pas terminé son paiement : il n&apos;y a rien à
              préparer pour l&apos;instant.
            </Remarque>
          ) : null}

          <section
            aria-labelledby={idArticles}
            className="@2xl/panneau:col-span-3"
          >
            <h3 id={idArticles} className="font-semibold">
              {pluriel(nombreArticles(commande), "article")}
            </h3>
            <ul className="mt-3 flex flex-col gap-3">
              {commande.lignes.map((ligne) => (
                <CarteArticle
                  key={ligne.id}
                  ligne={ligne}
                  dejaRembourses={dejaRembourses[ligne.id] ?? 0}
                />
              ))}
            </ul>
          </section>

          <div className="flex flex-col gap-8 @2xl/panneau:col-span-2">
            <Client commande={commande} />
            <Paiement
              commande={commande}
              remboursements={remboursements}
              maintenant={maintenant}
            />
          </div>
        </div>
      </div>

      {peutMarquerPrete || peutRembourser ? (
        <SheetFooter className="flex-row flex-wrap justify-end gap-2 border-t bg-card px-5 py-4 sm:px-6">
          {peutRembourser ? (
            <RemboursementCommande
              commande={commande}
              remboursements={remboursements}
            />
          ) : null}
          {peutMarquerPrete ? (
            <MarquerPrete commande={commande} onMarquee={onMarquee} />
          ) : null}
        </SheetFooter>
      ) : null}
    </>
  );
}

function BoutonFermer({ onFermer }: { onFermer: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={onFermer}
      className="-mt-1 -mr-2 shrink-0"
    >
      <X aria-hidden="true" />
      <span className="sr-only">Fermer</span>
    </Button>
  );
}

function Remarque({
  icone: Icone,
  className,
  children,
}: {
  icone: LucideIcon;
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-lg bg-muted p-3 text-sm",
        className,
      )}
    >
      <Icone
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      {children}
    </p>
  );
}

function CarteArticle({
  ligne,
  dejaRembourses,
}: {
  ligne: LigneCommande;
  dejaRembourses: number;
}) {
  const supplement = ligne.supplement ?? 0;
  const sousTotal = ligne.prix * ligne.quantite + supplement;
  const rendu = montantRembourse(ligne, 0, dejaRembourses);

  return (
    <li className="rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium text-pretty">{ligne.libelle}</p>
        <p className="shrink-0 font-medium tabular-nums">
          {formaterMontant(sousTotal)}
        </p>
      </div>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Réf.{" "}
        <span className="font-medium text-foreground">
          {referenceLigne(ligne)}
        </span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">
        {ligne.quantite} × {formaterMontant(ligne.prix)}
        {supplement > 0
          ? ` + supplément sans carte ${formaterMontant(supplement)}`
          : null}
      </p>
      {dejaRembourses > 0 ? (
        <p className="mt-2 text-sm text-muted-foreground tabular-nums">
          {dejaRembourses >= ligne.quantite
            ? "Entièrement remboursé"
            : `${dejaRembourses} sur ${ligne.quantite} remboursé${dejaRembourses > 1 ? "s" : ""}`}
          {" · "}
          {formaterMontant(rendu)}
        </p>
      ) : null}
      {ligne.type === "cle" && ligne.justificatifs ? (
        <Justificatifs justificatifs={ligne.justificatifs} />
      ) : null}
    </li>
  );
}

function Justificatifs({
  justificatifs,
}: {
  justificatifs: NonNullable<LigneCommande["justificatifs"]>;
}) {
  const documents = [
    ...(justificatifs.fichierCartePath
      ? [
          {
            libelle: "Carte de propriété",
            chemin: justificatifs.fichierCartePath,
          },
        ]
      : []),
    ...Object.entries(justificatifs.fichiersPaths ?? {}).map(
      ([id, chemin]) => ({
        libelle: LIBELLES_DOCUMENTS[id] ?? id,
        chemin,
      }),
    ),
  ];

  return (
    <div className="mt-4 flex flex-col gap-3 border-t pt-4">
      {justificatifs.numeroCle ? (
        <p className="text-sm">
          <span className="text-muted-foreground">N° de clé</span>{" "}
          <span className="font-medium tabular-nums">
            {justificatifs.numeroCle}
          </span>
        </p>
      ) : null}
      {documents.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Justificatifs">
          {documents.map((document) => (
            <li key={document.chemin}>
              <BoutonDocument
                libelle={document.libelle}
                chemin={document.chemin}
              />
            </li>
          ))}
        </ul>
      ) : justificatifs.aCarte === null ? null : (
        // aCarte est null quand la clé ne demande que son numéro
        <p className="flex items-center gap-2 text-sm text-warning">
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          Aucun justificatif joint à cet article.
        </p>
      )}
    </div>
  );
}

// Les documents sont privés : un lien temporaire est demandé au serveur. La
// fenêtre s'ouvre pendant le clic (sinon le navigateur la bloque), le lien
// arrive ensuite.
function BoutonDocument({
  libelle,
  chemin,
}: {
  libelle: string;
  chemin: string;
}) {
  const [enCours, setEnCours] = useState(false);

  async function ouvrir() {
    if (enCours) return;
    const fenetre = window.open("", "_blank");
    if (!fenetre) {
      toast.error(
        "Le navigateur a bloqué la nouvelle fenêtre. Autorisez-la pour ce site, puis réessayez.",
      );
      return;
    }
    // Le document vient d'un client : il ne doit pas pouvoir agir sur cette page
    fenetre.opener = null;
    fenetre.document.title = libelle;
    fenetre.document.body.textContent = "Ouverture du document…";
    setEnCours(true);
    try {
      const resultat = await genererUrlJustificatif(chemin);
      if (resultat.success) {
        fenetre.location.href = resultat.url;
        return;
      }
      fenetre.close();
      toast.error(
        `« ${libelle} » n'a pas pu être ouvert. Réessayez dans un instant.`,
      );
    } catch {
      fenetre.close();
      toast.error(
        `« ${libelle} » n'a pas pu être ouvert. Vérifiez la connexion, puis réessayez.`,
      );
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={ouvrir}
      aria-disabled={enCours || undefined}
      className="h-auto min-h-9 justify-start py-1.5 text-left whitespace-normal"
    >
      {enCours ? (
        <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />
      ) : (
        <FileText aria-hidden="true" />
      )}
      {libelle}
      <ExternalLink className="text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">(nouvel onglet)</span>
    </Button>
  );
}

function Client({ commande }: { commande: Commande }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="font-semibold">
        Client
      </h3>
      <ul className="mt-3 flex flex-col gap-2.5 text-sm">
        <LigneContact icone={Mail}>
          <a
            href={`mailto:${commande.email}`}
            className="break-all underline-offset-4 hover:underline"
          >
            {commande.email}
          </a>
        </LigneContact>
        {commande.telephone ? (
          <LigneContact icone={Phone}>
            <a
              href={`tel:${commande.telephone.replace(/\s/g, "")}`}
              className="tabular-nums underline-offset-4 hover:underline"
            >
              {commande.telephone}
            </a>
          </LigneContact>
        ) : null}
        <LigneContact icone={MapPin}>
          <span>
            {commande.rue}
            <br />
            {commande.codePostal} {commande.ville}
          </span>
        </LigneContact>
      </ul>
    </section>
  );
}

function LigneContact({
  icone: Icone,
  children,
}: {
  icone: LucideIcon;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start gap-2.5">
      <Icone
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      {children}
    </li>
  );
}

function Paiement({
  commande,
  remboursements,
  maintenant,
}: Omit<PropsDetail, "onFermer" | "onMarquee">) {
  const id = useId();
  const rembourse = commande.montantRembourse;
  const libelleLigne = (ligneId: string) => {
    const ligne = commande.lignes.find(({ id }) => id === ligneId);
    return ligne ? `${ligne.libelle} (${identiteLigne(ligne)})` : "Article";
  };

  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="font-semibold">
        Paiement
      </h3>
      <dl className="mt-3 flex flex-col gap-2 text-sm tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Total payé</dt>
          <dd>{formaterMontant(commande.total)}</dd>
        </div>
        {rembourse > 0 ? (
          <>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Remboursé</dt>
              <dd>&minus;&nbsp;{formaterMontant(rembourse)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t pt-2 font-semibold">
              <dt>Reste encaissé</dt>
              <dd>{formaterMontant(commande.total - rembourse)}</dd>
            </div>
          </>
        ) : null}
      </dl>

      {remboursements.length > 0 ? (
        <>
          <h4 className="mt-6 text-sm font-medium text-muted-foreground">
            Remboursements
          </h4>
          <ol className="mt-2 flex flex-col gap-2">
            {remboursements.map((remboursement) => (
              <li
                key={remboursement.id}
                className="rounded-lg bg-muted/60 p-3 text-sm"
              >
                <div className="flex justify-between gap-3">
                  <time
                    dateTime={remboursement.createdAt}
                    title={dateComplete(remboursement.createdAt)}
                  >
                    {quand(remboursement.createdAt, maintenant)}
                  </time>
                  <span className="font-medium tabular-nums">
                    {formaterMontant(remboursement.montant)}
                  </span>
                </div>
                <p className="mt-0.5 text-muted-foreground">
                  {remboursement.lignesRemboursees
                    .map(
                      (ligne) =>
                        `${libelleLigne(ligne.ligneId)} × ${ligne.quantite}`,
                    )
                    .join(", ")}
                </p>
              </li>
            ))}
          </ol>
        </>
      ) : null}
    </section>
  );
}

function MarquerPrete({
  commande,
  onMarquee,
}: {
  commande: Commande;
  onMarquee: () => void;
}) {
  const [ouverte, setOuverte] = useState(false);
  const [enCours, demarrer] = useTransition();
  const client = `${commande.prenom} ${commande.nom}`;

  function confirmer() {
    if (enCours) return;
    demarrer(async () => {
      const resultat = await marquerCommandePrete(commande.id);
      if (!resultat.success) {
        toast.error(
          resultat.message ??
            "La commande n'a pas pu être marquée comme prête. Réessayez dans un instant.",
        );
        return;
      }
      // Un message malgré la réussite : l'e-mail n'est pas parti
      if (resultat.message) toast.warning(resultat.message);
      else
        toast.success(
          `Commande marquée comme prête. Un e-mail prévient ${client}.`,
        );
      setOuverte(false);
      onMarquee();
    });
  }

  return (
    <AlertDialog
      open={ouverte}
      onOpenChange={(ouvrir) => {
        if (!enCours) setOuverte(ouvrir);
      }}
    >
      <AlertDialogTrigger render={<Button />}>
        <PackageCheck aria-hidden="true" />
        Marquer comme prête
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Marquer la commande comme prête&nbsp;?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {client} recevra un e-mail à {commande.email} pour venir la
            chercher. Cela ne peut pas être annulé.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={enCours}>Annuler</AlertDialogCancel>
          <AlertDialogAction
            onClick={confirmer}
            aria-disabled={enCours || undefined}
          >
            {enCours ? (
              <LoaderCircle
                className="motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <PackageCheck aria-hidden="true" />
            )}
            Marquer comme prête
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function Indisponible({
  erreur,
  onFermer,
}: {
  erreur: boolean;
  onFermer: () => void;
}) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  return (
    <>
      <SheetHeader className="border-b px-5 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <SheetTitle className="text-lg font-semibold">
              {erreur
                ? "La commande n'a pas pu être chargée"
                : "Commande introuvable"}
            </SheetTitle>
            <SheetDescription>
              {erreur
                ? "Le serveur n'a pas répondu comme prévu. Réessayez dans un instant."
                : "Elle a peut-être été supprimée, ou l'adresse est incomplète."}
            </SheetDescription>
          </div>
          <BoutonFermer onFermer={onFermer} />
        </div>
      </SheetHeader>
      <div className="flex flex-wrap gap-2 px-5 py-6 sm:px-6">
        {erreur ? (
          <Button
            onClick={() => demarrer(() => router.refresh())}
            aria-disabled={enCours || undefined}
          >
            <RotateCw
              className={enCours ? "motion-safe:animate-spin" : undefined}
              aria-hidden="true"
            />
            Réessayer
          </Button>
        ) : null}
        <Button variant={erreur ? "outline" : "default"} onClick={onFermer}>
          Revenir à la liste
        </Button>
      </div>
    </>
  );
}
