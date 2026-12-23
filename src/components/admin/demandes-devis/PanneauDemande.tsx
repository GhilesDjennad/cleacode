"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type ReactNode } from "react";
import {
  CircleAlert,
  Copy,
  LoaderCircle,
  Mail,
  PackageCheck,
  Phone,
  RotateCw,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { EnvoiDevis } from "@/components/admin/demandes-devis/EnvoiDevis";
import { PhotosDemande } from "@/components/admin/demandes-devis/PhotosDemande";
import { RemboursementDemande } from "@/components/admin/demandes-devis/RemboursementDemande";
import { StatutDemande } from "@/components/admin/demandes-devis/StatutDemande";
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
  jourEnLettres,
  quand,
  resteRemboursable,
  type DemandeAdmin,
  type RemboursementDevis,
} from "@/lib/admin/affichageDemandes";
import type { DemandeOuverte } from "@/lib/admin/demandesDevis";
import { marquerDevisPret } from "@/lib/devis/actions";
import { numeroCourt } from "@/lib/numeroCourt";

type Props = {
  ouverte: DemandeOuverte;
  // La liste telle qu'elle était, sans la demande : où mène la fermeture
  adresseListe: string;
  maintenant: number;
};

// Le détail d'une demande, ouvert par l'adresse (?demande=…) : le bouton
// Retour le ferme, un rechargement le garde ouvert.
export function PanneauDemande({ ouverte, adresseListe, maintenant }: Props) {
  const router = useRouter();
  const [ouvert, setOuvert] = useState(true);
  const [, demarrer] = useTransition();

  // Le panneau se ferme tout de suite ; la liste, relue, arrive juste après
  function fermer() {
    setOuvert(false);
    demarrer(() => router.replace(adresseListe, { scroll: false }));
  }

  // Après l'envoi du devis ou « Marquer comme prête » : le layout est relu
  // lui aussi, pour que la pastille « à traiter » de la barre latérale suive
  function fermerApresAction() {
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
            ouverte={ouverte}
            maintenant={maintenant}
            onFermer={fermer}
            onTraitee={fermerApresAction}
          />
        ) : (
          <Indisponible erreur={ouverte.etat === "erreur"} onFermer={fermer} />
        )}
      </SheetContent>
    </Sheet>
  );
}

type PropsDetail = {
  ouverte: Extract<DemandeOuverte, { etat: "trouvee" }>;
  maintenant: number;
  onFermer: () => void;
  onTraitee: () => void;
};

function Detail({ ouverte, maintenant, onFermer, onTraitee }: PropsDetail) {
  const { demande, remboursements, photos, limitePaiement } = ouverte;
  const peutMarquerPrete = demande.statut === "payee";
  const peutRembourser =
    (demande.statut === "payee" || demande.statut === "prete") &&
    resteRemboursable(demande) > 0;

  return (
    <>
      <SheetHeader className="gap-3 border-b px-5 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <SheetTitle className="truncate text-lg font-semibold">
              {demande.prenom} {demande.nom}
            </SheetTitle>
            <SheetDescription>
              Demande n° {numeroCourt(demande.id)} reçue le{" "}
              {dateComplete(demande.createdAt)}
            </SheetDescription>
          </div>
          <BoutonFermer onFermer={onFermer} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <StatutDemande statut={demande.statut} />
          <span className="text-sm text-muted-foreground">
            {quand(demande.createdAt, maintenant)}
          </span>
        </div>
      </SheetHeader>

      <div className="@container/panneau min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-8 px-5 py-6 sm:px-6">
          <PhotosDemande demande={demande} liens={photos} />
          <div className="grid gap-8 @xl/panneau:grid-cols-2">
            <Client demande={demande} />
            {demande.montantDevis !== null ? (
              <Devis
                demande={demande}
                montant={demande.montantDevis}
                remboursements={remboursements}
                limitePaiement={limitePaiement}
                maintenant={maintenant}
              />
            ) : null}
          </div>
        </div>
      </div>

      {demande.statut === "nouvelle" ? (
        <EnvoiDevis demande={demande} onEnvoye={onTraitee} />
      ) : null}
      {/* Mobile : boutons pleine largeur, l'action principale en haut */}
      {peutMarquerPrete || peutRembourser ? (
        <SheetFooter className="flex-col-reverse gap-2 border-t bg-card px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          {peutRembourser ? <RemboursementDemande demande={demande} /> : null}
          {peutMarquerPrete ? (
            <MarquerPrete demande={demande} onMarquee={onTraitee} />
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

function Client({ demande }: { demande: DemandeAdmin }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="font-semibold">
        Client
      </h3>
      <ul className="mt-3 flex flex-col gap-2.5 text-sm">
        <LigneContact icone={Mail}>
          <a
            href={`mailto:${demande.email}`}
            className="break-all underline-offset-4 hover:underline"
          >
            {demande.email}
          </a>
        </LigneContact>
        {demande.telephone ? (
          <LigneContact icone={Phone}>
            <a
              href={`tel:${demande.telephone.replace(/[^\d+]/g, "")}`}
              className="tabular-nums underline-offset-4 hover:underline"
            >
              {demande.telephone}
            </a>
          </LigneContact>
        ) : null}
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

// Où en est le paiement, statut par statut
const PAIEMENT: Partial<Record<DemandeAdmin["statut"], string>> = {
  devis_envoye: "En attente du client",
  payee: "Payé en ligne",
  prete: "Payé en ligne",
  refusee: "Devis refusé",
  remboursee: "Remboursé en totalité",
};

type PropsDevis = {
  demande: DemandeAdmin;
  montant: number;
  remboursements: RemboursementDevis[];
  limitePaiement: number | null;
  maintenant: number;
};

function Devis({
  demande,
  montant,
  remboursements,
  limitePaiement,
  maintenant,
}: PropsDevis) {
  const id = useId();
  const rembourse = demande.montantRembourse;
  const paiement = PAIEMENT[demande.statut];

  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="font-semibold">
        Devis
      </h3>
      <dl className="mt-3 flex flex-col gap-2 text-sm">
        <Ligne terme="Montant">
          <span className="tabular-nums">{formaterMontant(montant)}</span>
        </Ligne>
        {demande.devisEnvoyeAt ? (
          <Ligne terme="Envoyé">
            <time
              dateTime={demande.devisEnvoyeAt}
              title={dateComplete(demande.devisEnvoyeAt)}
            >
              {quand(demande.devisEnvoyeAt, maintenant)}
            </time>
          </Ligne>
        ) : null}
        {paiement ? <Ligne terme="Paiement">{paiement}</Ligne> : null}
        {rembourse > 0 ? (
          <>
            <Ligne terme="Remboursé">
              <span className="tabular-nums">
                &minus;&nbsp;{formaterMontant(rembourse)}
              </span>
            </Ligne>
            <div className="flex justify-between gap-4 border-t pt-2 font-semibold">
              <dt>Reste encaissé</dt>
              <dd className="tabular-nums">
                {formaterMontant(Math.max(0, montant - rembourse))}
              </dd>
            </div>
          </>
        ) : null}
      </dl>

      {demande.statut === "devis_envoye" ? (
        <AttentePaiement
          demande={demande}
          limitePaiement={limitePaiement}
          maintenant={maintenant}
        />
      ) : null}

      {remboursements.length > 0 ? (
        <>
          <h4 className="mt-6 text-sm font-medium text-muted-foreground">
            Remboursements
          </h4>
          <ol className="mt-2 flex flex-col gap-2">
            {remboursements.map((remboursement) => (
              <li
                key={remboursement.id}
                className="flex justify-between gap-3 rounded-lg bg-muted/60 p-3 text-sm"
              >
                <time
                  dateTime={remboursement.createdAt}
                  title={dateComplete(remboursement.createdAt)}
                >
                  {quand(remboursement.createdAt, maintenant)}
                </time>
                <span className="font-medium tabular-nums">
                  {formaterMontant(remboursement.montant)}
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : null}
    </section>
  );
}

function Ligne({ terme, children }: { terme: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{terme}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}

type PropsAttente = {
  demande: DemandeAdmin;
  limitePaiement: number | null;
  maintenant: number;
};

// Le client a le devis : il paie ou refuse en ligne. S'il n'a pas reçu
// l'e-mail, le lien peut lui être envoyé autrement.
function AttentePaiement({
  demande,
  limitePaiement,
  maintenant,
}: PropsAttente) {
  async function copierLien() {
    const lien = new URL(`/devis/${demande.id}`, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(lien);
      toast.success(
        "Lien du devis copié\u00a0: vous pouvez l'envoyer au client par SMS ou par e-mail.",
      );
    } catch {
      toast.error(`Le lien n'a pas pu être copié. Le voici\u00a0: ${lien}`);
    }
  }

  return (
    <div className="mt-4 rounded-lg bg-muted/60 p-3 text-sm">
      <p className="text-pretty">
        {limitePaiement === null ? (
          "Le client peut payer le devis en ligne, ou le refuser."
        ) : limitePaiement > maintenant ? (
          <>
            Le client a jusqu&apos;au{" "}
            <strong className="font-medium">
              {jourEnLettres(limitePaiement)}
            </strong>{" "}
            pour payer en ligne. Sans paiement, le devis sera refusé
            automatiquement.
          </>
        ) : (
          "Le délai de paiement est passé\u00a0: le devis va être refusé automatiquement."
        )}
      </p>
      <Button variant="outline" size="sm" onClick={copierLien} className="mt-3">
        <Copy aria-hidden="true" />
        Copier le lien du devis
      </Button>
    </div>
  );
}

function MarquerPrete({
  demande,
  onMarquee,
}: {
  demande: DemandeAdmin;
  onMarquee: () => void;
}) {
  const [ouverte, setOuverte] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const client = `${demande.prenom} ${demande.nom}`;

  function confirmer() {
    if (enCours) return;
    setErreur(null);
    demarrer(async () => {
      try {
        const resultat = await marquerDevisPret(demande.id);
        if (!resultat.success) {
          setErreur(
            resultat.message ??
              "La demande n'a pas pu être marquée comme prête. Réessayez dans un instant.",
          );
          return;
        }
        // Un message malgré la réussite : l'e-mail n'est pas parti
        if (resultat.message) toast.warning(resultat.message);
        else
          toast.success(
            `Clé marquée comme prête. Un e-mail prévient ${client}.`,
          );
        setOuverte(false);
        onMarquee();
      } catch {
        setErreur(
          "Le serveur n'a pas répondu. Vérifiez la connexion, puis réessayez.",
        );
      }
    });
  }

  return (
    <AlertDialog
      open={ouverte}
      onOpenChange={(ouvrir) => {
        if (enCours) return;
        setOuverte(ouvrir);
        if (ouvrir) setErreur(null);
      }}
    >
      <AlertDialogTrigger
        render={<Button className="h-10 w-full px-4 sm:w-auto" />}
      >
        <PackageCheck aria-hidden="true" />
        Marquer comme prête
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Marquer la clé comme prête&nbsp;?</AlertDialogTitle>
          <AlertDialogDescription>
            {client} recevra un e-mail à {demande.email} pour lui dire que sa
            clé est prête. Cela ne peut pas être annulé.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {erreur ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
          >
            <CircleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {erreur}
          </p>
        ) : null}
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
                ? "La demande n'a pas pu être chargée"
                : "Demande introuvable"}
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
