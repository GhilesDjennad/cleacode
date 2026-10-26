"use client";

import { useState, useMemo, useTransition, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { Sparkles, RotateCw, X, ListX } from "lucide-react";
import { genererFacturesDuMois } from "@/lib/ford/actions";
import { FactureDetailSheet } from "./FactureDetailSheet";
import type { CommandeFord, FactureFord } from "@/lib/types/commande-ford";
import { motion } from "motion/react";

type FacturesFordTableProps = {
  commandes: CommandeFord[];
  factures: FactureFord[];
};

const NOMS_MOIS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

const ANNEE_ACTUELLE = new Date().getFullYear();
const ANNEES_DISPONIBLES = [
  ANNEE_ACTUELLE,
  ANNEE_ACTUELLE - 1,
  ANNEE_ACTUELLE - 2,
];

function formaterPeriode(periode: string) {
  const [annee, mois] = periode.split("-");
  return `${NOMS_MOIS[Number(mois) - 1]} ${annee}`;
}

export function FacturesFordTable({
  commandes,
  factures,
}: FacturesFordTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [actualisationEnCours, startActualisation] = useTransition();

  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [moisChoisi, setMoisChoisi] = useState("");
  const [anneeChoisie, setAnneeChoisie] = useState(String(ANNEE_ACTUELLE));
  const [erreur, setErreur] = useState<string | null>(null);

  const [clientFiltre, setClientFiltre] = useState("tous");
  const [rechercheClient, setRechercheClient] = useState("");
  const [rechercheClientVisible, setRechercheClientVisible] = useState(false);
  const [periodeFiltre, setPeriodeFiltre] = useState("tous");

  const [factureSelectionnee, setFactureSelectionnee] =
    useState<FactureFord | null>(null);
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);

  const clientsDisponibles = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of factures) {
      map.set(
        f.clientId,
        `${f.numeroClient}${f.nomSociete ? ` - ${f.nomSociete}` : ""}`,
      );
    }
    return Array.from(map.entries());
  }, [factures]);

  const clientsFiltresRecherche = useMemo(() => {
    const r = rechercheClient.toLowerCase();
    if (r === "") return clientsDisponibles;
    return clientsDisponibles.filter(([, label]) =>
      label.toLowerCase().includes(r),
    );
  }, [clientsDisponibles, rechercheClient]);

  const labelClientSelectionne =
    clientFiltre === "tous"
      ? "Tous les clients"
      : (clientsDisponibles.find(([id]) => id === clientFiltre)?.[1] ??
        "Tous les clients");

  const periodesDisponibles = useMemo(() => {
    const set = new Set(factures.map((f) => f.periode));
    return Array.from(set).sort().reverse();
  }, [factures]);

  const periodesParAnnee = useMemo(() => {
    const groupes = new Map<string, string[]>();
    for (const p of periodesDisponibles) {
      const annee = p.split("-")[0];
      if (!groupes.has(annee)) groupes.set(annee, []);
      groupes.get(annee)!.push(p);
    }
    return Array.from(groupes.entries()).sort((a, b) =>
      b[0].localeCompare(a[0]),
    );
  }, [periodesDisponibles]);

  const facturesFiltrees = useMemo(() => {
    return factures.filter(
      (f) =>
        (clientFiltre === "tous" || f.clientId === clientFiltre) &&
        (periodeFiltre === "tous" || f.periode === periodeFiltre),
    );
  }, [factures, clientFiltre, periodeFiltre]);

  function selectionnerClient(id: string) {
    setClientFiltre(id);
    setRechercheClientVisible(false);
    setRechercheClient("");
  }

  function handleSupprimerFiltres() {
    setClientFiltre("tous");
    setRechercheClient("");
    setPeriodeFiltre("tous");
  }

  function handleGenerer() {
    setErreur(null);
    if (!moisChoisi) {
      setErreur("Merci de choisir un mois.");
      return;
    }

    const moisFormate = `${anneeChoisie}-${moisChoisi.padStart(2, "0")}`;

    startTransition(async () => {
      const resultat = await genererFacturesDuMois(moisFormate);

      if (!resultat.success) {
        setErreur(resultat.message ?? "Une erreur est survenue.");
        return;
      }

      if (resultat.count === 0) {
        toast.success("Aucune commande à facturer pour ce mois.");
      } else {
        toast.success(
          `${resultat.count} facture${resultat.count > 1 ? "s" : ""} générée${resultat.count > 1 ? "s" : ""} avec succès.`,
        );
      }

      setDialogOuvert(false);
      setMoisChoisi("");
      router.refresh();
    });
  }

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  function ouvrirDetail(facture: FactureFord) {
    setSheetKey((k) => k + 1);
    setFactureSelectionnee(facture);
    setSheetOuvert(true);
  }

  useEffect(() => {
    const factureId = searchParams.get("factureId");
    if (!factureId) return;

    const facture = factures.find((f) => f.id === factureId);
    if (facture) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- ouverture volontaire du sheet depuis un lien profond (paramètre d'URL)
      ouvrirDetail(facture);
    }

    const params = new URLSearchParams(searchParams.toString());
    params.delete("factureId");
    router.replace(
      `/admin/factures-ford${params.toString() ? `?${params.toString()}` : ""}`,
      { scroll: false },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ne doit s'exécuter qu'une fois au chargement, à l'arrivée depuis un lien profond
  }, []);

  const filtresActifs = clientFiltre !== "tous" || periodeFiltre !== "tous";

  return (
    <div>
      {/* Résultats + actions de page */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {facturesFiltrees.length} résultat
          {facturesFiltrees.length !== 1 ? "s" : ""}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <motion.div
            whileHover={!actualisationEnCours ? { scale: 1.03 } : undefined}
            whileTap={!actualisationEnCours ? { scale: 0.97 } : undefined}
            transition={{ duration: 0.2 }}
          >
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer disabled:cursor-not-allowed"
              onClick={handleActualiser}
              disabled={actualisationEnCours}
            >
              {actualisationEnCours ? (
                <Spinner className="size-4" />
              ) : (
                <RotateCw className="size-4" aria-hidden="true" />
              )}
              Actualiser
            </Button>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.2 }}
          >
            <Button
              className="cursor-pointer"
              onClick={() => setDialogOuvert(true)}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              Générer les factures du mois
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Filtres regroupés */}
      <div className="mb-6 flex flex-col flex-wrap items-stretch gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-end">
        <div className="relative flex flex-col gap-1.5 w-full sm:w-auto">
          <Label className="text-xs text-muted-foreground">Client</Label>
          <Input
            className="w-full sm:w-56"
            placeholder="Rechercher un client..."
            value={
              rechercheClientVisible ? rechercheClient : labelClientSelectionne
            }
            onChange={(e) => setRechercheClient(e.target.value)}
            onFocus={() => {
              setRechercheClientVisible(true);
              setRechercheClient("");
            }}
            onBlur={() =>
              setTimeout(() => setRechercheClientVisible(false), 150)
            }
          />
          {rechercheClientVisible && (
            <ul className="absolute top-full z-10 mt-1 max-h-64 w-full sm:w-56 overflow-y-auto rounded-md border bg-popover shadow-md">
              <li>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                  onClick={() => selectionnerClient("tous")}
                >
                  Tous les clients
                </button>
              </li>
              {clientsFiltresRecherche.map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                    onClick={() => selectionnerClient(id)}
                  >
                    {label}
                  </button>
                </li>
              ))}
              {clientsFiltresRecherche.length === 0 && (
                <li className="px-3 py-2 text-sm text-muted-foreground">
                  Aucun client trouvé.
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-auto">
          <Label className="text-xs text-muted-foreground">Mois</Label>
          <Select
            value={periodeFiltre}
            onValueChange={(v) => setPeriodeFiltre(v ?? "tous")}
          >
            <SelectTrigger className="w-full sm:w-44 cursor-pointer">
              <SelectValue placeholder="Filtrer par mois">
                {periodeFiltre === "tous"
                  ? "Tous les mois"
                  : formaterPeriode(periodeFiltre)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous les mois</SelectItem>
              {periodesParAnnee.map(([annee, periodes]) => (
                <SelectGroup key={annee}>
                  <SelectLabel>{annee}</SelectLabel>
                  {periodes.map((p) => (
                    <SelectItem key={p} value={p}>
                      {formaterPeriode(p)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </div>

        <motion.div
          className="w-full sm:ml-auto sm:w-auto"
          whileHover={filtresActifs ? { scale: 1.03 } : undefined}
          whileTap={filtresActifs ? { scale: 0.97 } : undefined}
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="outline"
            className="w-full cursor-pointer disabled:cursor-not-allowed sm:w-auto"
            onClick={handleSupprimerFiltres}
            disabled={!filtresActifs}
          >
            <ListX className="size-4" aria-hidden="true" />
            Supprimer les filtres
          </Button>
        </motion.div>
      </div>

      {/* VUE MOBILE : Cartes */}
      <div className="md:hidden flex flex-col gap-3">
        {facturesFiltrees.length > 0 ? (
          facturesFiltrees.map((f) => (
            <div
              key={f.id}
              className="bg-card border rounded-lg p-4 shadow-sm flex flex-col gap-2 cursor-pointer active:scale-[0.99] transition-transform"
              onClick={() => ouvrirDetail(f)}
            >
              <div className="flex justify-between items-start">
                <span className="font-semibold text-base">
                  {formaterPeriode(f.periode)}
                </span>
                <span className="font-bold text-primary">
                  {f.montantTotal.toFixed(2)} €
                </span>
              </div>
              <div className="flex flex-col text-sm text-muted-foreground">
                <span>Code client: {f.numeroClient}</span>
                <span>Client: {f.nomSociete || "—"}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-muted-foreground border rounded-lg bg-card">
            Aucune facture ne correspond à ces filtres.
          </div>
        )}
      </div>

      {/* VUE DESKTOP : Tableau */}
      <div className="hidden md:block overflow-hidden rounded-md border bg-card">
        {" "}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Période</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Montant</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {facturesFiltrees.length > 0 ? (
              facturesFiltrees.map((f) => (
                <TableRow
                  key={f.id}
                  className="cursor-pointer"
                  onClick={() => ouvrirDetail(f)}
                >
                  <TableCell className="font-medium">
                    {formaterPeriode(f.periode)}
                  </TableCell>
                  <TableCell>{f.numeroClient}</TableCell>
                  <TableCell>{f.nomSociete || "—"}</TableCell>
                  <TableCell className="font-medium">
                    {f.montantTotal.toFixed(2)} €
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-24 text-center text-muted-foreground"
                >
                  Aucune facture ne correspond à ces filtres.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOuvert} onOpenChange={setDialogOuvert}>
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-lg rounded-lg">
          <DialogHeader>
            <DialogTitle>Générer les factures du mois</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Toutes les commandes en attente du mois choisi seront regroupées
              en une facture par client.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Mois</Label>
                <Select
                  value={moisChoisi}
                  onValueChange={(v) => setMoisChoisi(v ?? "")}
                >
                  <SelectTrigger className="w-full cursor-pointer">
                    <SelectValue placeholder="Choisir">
                      {moisChoisi
                        ? NOMS_MOIS[Number(moisChoisi) - 1]
                        : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {NOMS_MOIS.map((nom, index) => (
                      <SelectItem
                        key={nom}
                        value={String(index + 1).padStart(2, "0")}
                      >
                        {nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>Année</Label>
                <Select
                  value={anneeChoisie}
                  onValueChange={(v) =>
                    setAnneeChoisie(v ?? String(ANNEE_ACTUELLE))
                  }
                >
                  <SelectTrigger className="w-full cursor-pointer">
                    <SelectValue placeholder="Choisir">
                      {anneeChoisie}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ANNEES_DISPONIBLES.map((annee) => (
                      <SelectItem key={annee} value={String(annee)}>
                        {annee}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {erreur && <MessageErreur message={erreur} />}{" "}
          </div>

          <DialogFooter className="flex flex-col gap-2 sm:flex-row mt-2">
            {" "}
            <motion.div
              className="w-full sm:w-auto"
              whileHover={!isPending ? { scale: 1.03 } : undefined}
              whileTap={!isPending ? { scale: 0.97 } : undefined}
              transition={{ duration: 0.2 }}
            >
              <Button
                className="w-full cursor-pointer sm:w-auto"
                variant="outline"
                onClick={() => setDialogOuvert(false)}
                disabled={isPending}
              >
                <X className="size-4 mr-2" aria-hidden="true" />
                Annuler
              </Button>
            </motion.div>
            <motion.div
              className="w-full sm:w-auto"
              whileHover={!isPending ? { scale: 1.03 } : undefined}
              whileTap={!isPending ? { scale: 0.97 } : undefined}
              transition={{ duration: 0.2 }}
            >
              <Button
                className="w-full cursor-pointer sm:w-auto"
                onClick={handleGenerer}
                disabled={isPending}
              >
                {isPending ? (
                  <Spinner className="size-4 mr-2" />
                ) : (
                  <Sparkles className="size-4 mr-2" aria-hidden="true" />
                )}
                Générer
              </Button>
            </motion.div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FactureDetailSheet
        key={sheetKey}
        facture={factureSelectionnee}
        commandes={commandes}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
      />
    </div>
  );
}
