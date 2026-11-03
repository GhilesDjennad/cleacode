import {
  Euro,
  ShoppingBag,
  Car,
  Receipt,
  FileQuestion,
  Users,
  RotateCcw,
} from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { gererErreurChargement } from "@/lib/chargement";
import { PeriodeSelector } from "@/components/admin/stats/PeriodeSelector";
import { StatCard } from "@/components/admin/stats/StatCard";
import { ActualiserButton } from "@/components/admin/stats/ActualiserButton";
import { Badge } from "@/components/ui/badge";

type SearchParams = {
  periode?: string;
  debut?: string;
  fin?: string;
};

function calculerBornes(searchParams: SearchParams): {
  debut: string | null;
  fin: string | null;
} {
  const periode = searchParams.periode ?? "mois";
  const maintenant = new Date();

  if (periode === "tout") {
    return { debut: null, fin: null };
  }

  if (periode === "personnalisee") {
    return {
      debut: searchParams.debut
        ? new Date(searchParams.debut).toISOString()
        : null,
      fin: searchParams.fin
        ? new Date(
            new Date(searchParams.fin).setHours(23, 59, 59, 999),
          ).toISOString()
        : null,
    };
  }

  const debut = new Date(maintenant);

  if (periode === "semaine") {
    const jour = debut.getDay();
    const diff = jour === 0 ? 6 : jour - 1; // recule jusqu'au lundi
    debut.setDate(debut.getDate() - diff);
  } else if (periode === "mois") {
    debut.setDate(1);
  } else if (periode === "annee") {
    debut.setMonth(0, 1);
  }
  debut.setHours(0, 0, 0, 0);

  return { debut: debut.toISOString(), fin: null };
}

function formaterMontant(montant: number): string {
  return `${montant.toFixed(2)} €`;
}

export default async function AdminIndexPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { debut, fin } = calculerBornes(params);

  const supabaseAdmin = createAdminClient();

  function appliquerPeriode<T>(requete: T, colonne: string = "created_at"): T {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- requête Supabase générique, le typage précis n'apporte rien ici
    let r: any = requete;
    if (debut) r = r.gte(colonne, debut);
    if (fin) r = r.lte(colonne, fin);
    return r;
  }

  // Commandes clés brevetées (payées/prêtes/remboursées) sur la période
  const { data: commandes, error: errCmd } = await appliquerPeriode(
    supabaseAdmin
      .from("commandes")
      .select("total, statut")
      .in("statut", ["payee", "prete", "remboursee"]),
  );
  if (errCmd) {
    gererErreurChargement(errCmd, "statistiques commandes");
  }
  const nbCommandes = commandes?.length ?? 0;
  const caCommandes = (commandes ?? []).reduce((s, c) => s + c.total, 0);

  // Devis payés (payés/prêts/remboursés) sur la période
  const { data: devisPayes, error: errDevisPayes } = await appliquerPeriode(
    supabaseAdmin
      .from("demandes_devis")
      .select("montant_devis")
      .in("statut", ["payee", "prete", "remboursee"]),
  );
  if (errDevisPayes) {
    gererErreurChargement(errDevisPayes, "statistiques devis payes");
  }
  const caDevis = (devisPayes ?? []).reduce(
    (s, d) => s + (d.montant_devis ?? 0),
    0,
  );
  const caBrut = caCommandes + caDevis;

  // Remboursements (commandes) sur la période
  const { data: remboursements, error: errRemb } = await appliquerPeriode(
    supabaseAdmin.from("remboursements").select("montant"),
  );
  if (errRemb) {
    gererErreurChargement(errRemb, "statistiques remboursements");
  }
  const montantRembourseCommandes = (remboursements ?? []).reduce(
    (s, r) => s + r.montant,
    0,
  );

  // Remboursements (devis) sur la période
  const { data: rembDevis, error: errRembDevis } = await appliquerPeriode(
    supabaseAdmin.from("remboursements_devis").select("montant"),
  );
  if (errRembDevis) {
    gererErreurChargement(errRembDevis, "statistiques remboursements devis");
  }
  const montantRembourseDevis = (rembDevis ?? []).reduce(
    (s, r) => s + r.montant,
    0,
  );

  const montantRembourseTotal =
    montantRembourseCommandes + montantRembourseDevis;
  const caNet = caBrut - montantRembourseTotal;

  // Factures Ford sur la période
  const { data: facturesFord, error: errFord } = await appliquerPeriode(
    supabaseAdmin.from("factures_ford").select("montant_total"),
  );
  if (errFord) {
    gererErreurChargement(errFord, "statistiques factures Ford");
  }
  const montantFord = (facturesFord ?? []).reduce(
    (s, f) => s + f.montant_total,
    0,
  );

  // Commandes Ford sur la période
  const { count: nbCommandesFord, error: errCmdFord } = await appliquerPeriode(
    supabaseAdmin
      .from("commandes_ford")
      .select("id", { count: "exact", head: true }),
  );
  if (errCmdFord) {
    gererErreurChargement(errCmdFord, "statistiques commandes Ford");
  }

  // Demandes de devis sur la période
  const { count: nbDemandesDevis, error: errDevis } = await appliquerPeriode(
    supabaseAdmin
      .from("demandes_devis")
      .select("id", { count: "exact", head: true }),
  );
  if (errDevis) {
    gererErreurChargement(errDevis, "statistiques demandes de devis");
  }

  // Clients PRO actifs — indépendant de la période
  const { count: nbClientsActifs, error: errClients } = await supabaseAdmin
    .from("clients")
    .select("id", { count: "exact", head: true })
    .eq("actif", true);
  if (errClients) {
    gererErreurChargement(errClients, "statistiques clients");
  }

  return (
    <div className="p-6">
      <div className="mb-8 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Accueil</h1>
        <div className="flex items-center gap-2">
          <PeriodeSelector />
          <ActualiserButton />
        </div>
      </div>

      <div className="flex flex-col gap-8">
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Clés brevetées
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              icon={Euro}
              label="CA clés brevetées"
              valeur={formaterMontant(caNet)}
              taille="grande"
              sousTexte="Commandes et devis, net des remboursements, sur la période"
            />
            <StatCard
              icon={ShoppingBag}
              label="Commandes clés brevetées"
              valeur={String(nbCommandes)}
              taille="grande"
            />
          </div>
        </section>

        <section>
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            FORD
            <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
              Pro
            </Badge>
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              icon={Car}
              label="Commandes FORD"
              valeur={String(nbCommandesFord ?? 0)}
            />
            <StatCard
              icon={Receipt}
              label="Montant FORD facturé"
              valeur={formaterMontant(montantFord)}
            />
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Autres
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              icon={FileQuestion}
              label="Demandes de devis"
              valeur={String(nbDemandesDevis ?? 0)}
            />
            <StatCard
              icon={Users}
              label="Clients PRO actifs"
              valeur={String(nbClientsActifs ?? 0)}
              sousTexte="Indépendant de la période"
            />
            <StatCard
              icon={RotateCcw}
              label="Total remboursé"
              valeur={formaterMontant(montantRembourseTotal)}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
