"use client";

import { useState, useMemo, useTransition, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { columns } from "./columns";
import { inviterClient } from "@/lib/clients/actions";
import type { Client } from "@/lib/types/client";
import { Checkbox } from "@/components/ui/checkbox";
import { ClientDetailSheet } from "./ClientDetailSheet";
import { motion } from "motion/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, RotateCw, X, StickyNote, ListX, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MessageErreur } from "@/components/commun/MessageErreur";
type SuggestionAdresse = {
  label: string;
  name: string;
  postcode: string;
  city: string;
};

type ClientsTableProps = {
  data: Client[];
};

export function ClientsTable({ data }: ClientsTableProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [recherche, setRecherche] = useState("");
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [actualisationEnCours, startActualisation] = useTransition();

  const [nouveauNumero, setNouveauNumero] = useState("");
  const [nouvelEmail, setNouvelEmail] = useState("");
  const [nouvelleSociete, setNouvelleSociete] = useState("");
  const [nouvellesAdresses, setNouvellesAdresses] = useState<string[]>([""]);
  const [nouveauCodePostal, setNouveauCodePostal] = useState("");
  const [nouvelleVille, setNouvelleVille] = useState("");
  const [nouveauPays, setNouveauPays] = useState("France");
  const [nouveauTelephone, setNouveauTelephone] = useState("");
  const [nouveauPortable, setNouveauPortable] = useState("");
  const [noteVisible, setNoteVisible] = useState(false);
  const [nouvelleNote, setNouvelleNote] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [statutFiltre, setStatutFiltre] = useState("tous");

  const [suggestions, setSuggestions] = useState<SuggestionAdresse[]>([]);
  const [suggestionsVisibles, setSuggestionsVisibles] = useState(false);
  const [accesFord, setAccesFord] = useState(false);
  const [clientSelectionne, setClientSelectionne] = useState<Client | null>(
    null,
  );
  const [sheetOuvert, setSheetOuvert] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);

  const clientsFiltres = useMemo(() => {
    const r = recherche.toLowerCase();
    return data.filter((c) => {
      const matchRecherche =
        r === "" ||
        c.numeroClient.toLowerCase().includes(r) ||
        c.email.toLowerCase().includes(r) ||
        (c.nomSociete ?? "").toLowerCase().includes(r);
      const matchStatut =
        statutFiltre === "tous" ||
        (statutFiltre === "actif" ? c.actif : !c.actif);
      return matchRecherche && matchStatut;
    });
  }, [data, recherche, statutFiltre]);

  const filtresActifs = recherche !== "" || statutFiltre !== "tous";

  function handleSupprimerFiltres() {
    setRecherche("");
    setStatutFiltre("tous");
  }

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table n'est pas mémoïsable par React Compiler, ce composant est donc laissé tel quel (sans effet fonctionnel)
  const table = useReactTable({
    data: clientsFiltres,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  // Autocomplétion d'adresse via l'API Adresse du gouvernement français
  useEffect(() => {
    const premiereAdresse = nouvellesAdresses[0] ?? "";
    if (premiereAdresse.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(premiereAdresse)}&limit=5`,
        );
        const data = await res.json();
        setSuggestions(
          (data.features ?? []).map(
            (f: {
              properties: {
                label: string;
                name: string;
                postcode: string;
                city: string;
              };
            }) => ({
              label: f.properties.label,
              name: f.properties.name,
              postcode: f.properties.postcode,
              city: f.properties.city,
            }),
          ),
        );
      } catch {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [nouvellesAdresses]);

  function selectionnerSuggestion(s: SuggestionAdresse) {
    setNouvellesAdresses((prev) => {
      const copie = [...prev];
      copie[0] = s.name;
      return copie;
    });
    setNouveauCodePostal(s.postcode);
    setNouvelleVille(s.city);
    setSuggestions([]);
    setSuggestionsVisibles(false);
  }

  function resetFormulaire() {
    setNouveauNumero("");
    setNouvelEmail("");
    setNouvelleSociete("");
    setNouvellesAdresses([""]);
    setNouveauCodePostal("");
    setNouvelleVille("");
    setNouveauPays("France");
    setNouveauTelephone("");
    setNouveauPortable("");
    setNoteVisible(false);
    setNouvelleNote("");
    setErreur(null);
    setAccesFord(false);
  }

  function ajouterChampAdresse() {
    setNouvellesAdresses((prev) => [...prev, ""]);
  }

  function supprimerChampAdresse(index: number) {
    setNouvellesAdresses((prev) => prev.filter((_, i) => i !== index));
  }

  function modifierChampAdresse(index: number, valeur: string) {
    setNouvellesAdresses((prev) =>
      prev.map((a, i) => (i === index ? valeur : a)),
    );
  }

  function handleInviter() {
    setErreur(null);

    if (!nouveauNumero.trim() || !nouvelEmail.trim()) {
      setErreur("Le numéro client et l'email sont obligatoires.");
      return;
    }

    startTransition(async () => {
      const resultat = await inviterClient({
        numeroClient: nouveauNumero,
        email: nouvelEmail,
        nomSociete: nouvelleSociete,
        adresses: nouvellesAdresses,
        codePostal: nouveauCodePostal,
        ville: nouvelleVille,
        pays: nouveauPays,
        telephone: nouveauTelephone,
        portable: nouveauPortable,
        note: nouvelleNote,
        typesClient: accesFord ? ["FORD"] : [],
      });

      if (resultat.success) {
        toast.success("Invitation envoyée avec succès.");
        setDialogOuvert(false);
        resetFormulaire();
        router.refresh();
      } else {
        setErreur(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

  function handleActualiser() {
    startActualisation(() => {
      router.refresh();
    });
  }

  function ouvrirDetail(client: Client) {
    setSheetKey((k) => k + 1);
    setClientSelectionne(client);
    setSheetOuvert(true);
  }

  useEffect(() => {
    const clientRecherche = searchParams.get("recherche");
    if (!clientRecherche) return;

    const client = data.find((c) => c.numeroClient === clientRecherche);
    if (client) {
      setRecherche(clientRecherche);
      ouvrirDetail(client);
    }

    const params = new URLSearchParams(searchParams.toString());
    params.delete("recherche");
    router.replace(
      `/admin/clients${params.toString() ? `?${params.toString()}` : ""}`,
      { scroll: false },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ne doit s'exécuter qu'une fois au chargement, à l'arrivée depuis un lien profond
  }, []);

  return (
    <>
      {/* Résultats + actions de page */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {clientsFiltres.length} client{clientsFiltres.length > 1 ? "s" : ""}
        </p>

        <div className="flex items-center gap-2">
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
                <Spinner className="size-4 mr-2" />
              ) : (
                <RotateCw className="size-4 mr-2" aria-hidden="true" />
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
              <Plus className="size-4 mr-2" aria-hidden="true" /> Inviter un
              client
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Barre de filtres regroupée */}
      <div className="mb-6 flex flex-col flex-wrap items-stretch gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
        {" "}
        <Input
          placeholder="Rechercher (numéro, société, email...)"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="w-full sm:max-w-xs"
        />
        <Select
          value={statutFiltre}
          onValueChange={(v) => setStatutFiltre(v ?? "tous")}
        >
          <SelectTrigger className="w-full sm:w-45 cursor-pointer">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les statuts</SelectItem>
            <SelectItem value="actif">Actif</SelectItem>
            <SelectItem value="suspendu">Suspendu</SelectItem>
          </SelectContent>
        </Select>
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
            <ListX className="size-4 mr-2" aria-hidden="true" /> Supprimer les
            filtres
          </Button>
        </motion.div>
      </div>

      {/* VUE MOBILE : Cartes */}
      <div className="md:hidden flex flex-col gap-3">
        {table.getRowModel().rows.length > 0 ? (
          table.getRowModel().rows.map((row) => {
            const client = row.original;
            return (
              <div
                key={row.id}
                className="bg-card border rounded-lg p-4 shadow-sm flex flex-col gap-2 cursor-pointer active:scale-[0.99] transition-transform"
                onClick={() => ouvrirDetail(client)}
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-base">
                    {client.numeroClient}
                  </span>
                  <Badge
                    className={
                      client.actif
                        ? "bg-primary text-primary-foreground hover:bg-primary shrink-0"
                        : "shrink-0"
                    }
                    variant={client.actif ? undefined : "destructive"}
                  >
                    {client.actif ? "Actif" : "Suspendu"}
                  </Badge>
                </div>
                <div className="flex flex-col text-sm mt-1 gap-0.5">
                  <span className="font-medium text-foreground">
                    {client.nomSociete || "Sans société"}
                  </span>
                  <span className="text-muted-foreground">{client.email}</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center text-muted-foreground border rounded-lg bg-card">
            Aucun client ne correspond à votre recherche.
          </div>
        )}
      </div>

      {/* VUE DESKTOP : Tableau */}
      <div className="hidden md:block overflow-hidden rounded-md border bg-card">
        {" "}
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  onClick={() => ouvrirDetail(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Aucun client ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOuvert} onOpenChange={setDialogOuvert}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Inviter un nouveau client</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            {/* Remplacement des grid-cols-2 fixes par des grilles adaptatives pour les petits écrans */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="numero">Numéro client *</Label>
                <Input
                  id="numero"
                  value={nouveauNumero}
                  onChange={(e) => setNouveauNumero(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={nouvelEmail}
                  onChange={(e) => setNouvelEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="societe">Nom de la société</Label>
              <Input
                id="societe"
                value={nouvelleSociete}
                onChange={(e) => setNouvelleSociete(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 rounded-md border p-3">
              <Checkbox
                id="accesFord"
                checked={accesFord}
                onCheckedChange={(checked) => setAccesFord(!!checked)}
              />
              <Label htmlFor="accesFord" className="cursor-pointer">
                Accès au catalogue FORD
              </Label>
            </div>
            <Separator />
            {/* Adresses dynamiques */}
            <div className="flex flex-col gap-2">
              <Label>Adresse</Label>
              {nouvellesAdresses.map((adresse, index) => (
                <div key={index} className="relative flex items-center gap-2">
                  <Input
                    placeholder={
                      index === 0
                        ? "Commencez à taper l'adresse..."
                        : `Complément d'adresse ${index + 1}`
                    }
                    value={adresse}
                    onChange={(e) =>
                      modifierChampAdresse(index, e.target.value)
                    }
                    onFocus={() => index === 0 && setSuggestionsVisibles(true)}
                    onBlur={() =>
                      index === 0 &&
                      setTimeout(() => setSuggestionsVisibles(false), 150)
                    }
                    autoComplete="off"
                  />
                  {nouvellesAdresses.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="cursor-pointer"
                      onClick={() => supprimerChampAdresse(index)}
                    >
                      <X className="size-4" aria-hidden="true" />{" "}
                    </Button>
                  )}
                  {index === 0 &&
                    suggestionsVisibles &&
                    suggestions.length > 0 && (
                      <ul className="absolute top-full z-10 mt-1 w-full max-h-64 overflow-y-auto rounded-md border bg-popover shadow-md">
                        {" "}
                        {suggestions.map((s) => (
                          <li key={s.label}>
                            <button
                              type="button"
                              className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                              onClick={() => selectionnerSuggestion(s)}
                            >
                              {s.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              ))}
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className="w-fit"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="cursor-pointer"
                  onClick={ajouterChampAdresse}
                >
                  <Plus className="size-3.5 mr-2" aria-hidden="true" /> Ajouter
                  une ligne d&apos;adresse
                </Button>
              </motion.div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="codePostal">Code postal</Label>
                <Input
                  id="codePostal"
                  value={nouveauCodePostal}
                  onChange={(e) => setNouveauCodePostal(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ville">Ville</Label>
                <Input
                  id="ville"
                  value={nouvelleVille}
                  onChange={(e) => setNouvelleVille(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pays">Pays</Label>
              <Input
                id="pays"
                value={nouveauPays}
                onChange={(e) => setNouveauPays(e.target.value)}
              />
            </div>
            <Separator />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="telephone">Téléphone</Label>
                <Input
                  id="telephone"
                  type="tel"
                  value={nouveauTelephone}
                  onChange={(e) => setNouveauTelephone(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="portable">Portable</Label>
                <Input
                  id="portable"
                  type="tel"
                  value={nouveauPortable}
                  onChange={(e) => setNouveauPortable(e.target.value)}
                />
              </div>
            </div>
            <Separator />
            {/* Note facultative, repliable */}
            {noteVisible ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="note">Note</Label>
                <Textarea
                  id="note"
                  value={nouvelleNote}
                  onChange={(e) => setNouvelleNote(e.target.value)}
                  rows={3}
                />
              </div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className="w-fit"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="cursor-pointer"
                  onClick={() => setNoteVisible(true)}
                >
                  <StickyNote className="size-3.5 mr-2" aria-hidden="true" />{" "}
                  Ajouter une note
                </Button>
              </motion.div>
            )}
            {erreur && <MessageErreur message={erreur} />}{" "}
          </div>

          <DialogFooter className="gap-2 mt-4">
            <motion.div
              whileHover={!isPending ? { scale: 1.03 } : undefined}
              whileTap={!isPending ? { scale: 0.97 } : undefined}
              transition={{ duration: 0.2 }}
              className="w-full sm:w-auto"
            >
              <Button
                variant="outline"
                className="w-full cursor-pointer sm:w-auto"
                onClick={() => setDialogOuvert(false)}
                disabled={isPending}
              >
                <X className="size-4 mr-2" aria-hidden="true" /> Annuler
              </Button>
            </motion.div>
            <motion.div
              whileHover={!isPending ? { scale: 1.03 } : undefined}
              whileTap={!isPending ? { scale: 0.97 } : undefined}
              transition={{ duration: 0.2 }}
              className="w-full sm:w-auto"
            >
              <Button
                className="w-full cursor-pointer sm:w-auto"
                onClick={handleInviter}
                disabled={isPending}
              >
                {isPending ? (
                  <Spinner className="size-4 mr-2" />
                ) : (
                  <Send className="size-4 mr-2" aria-hidden="true" />
                )}
                Envoyer l&apos;invitation
              </Button>
            </motion.div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ClientDetailSheet
        key={sheetKey}
        client={clientSelectionne}
        open={sheetOuvert}
        onOpenChange={setSheetOuvert}
      />
    </>
  );
}
