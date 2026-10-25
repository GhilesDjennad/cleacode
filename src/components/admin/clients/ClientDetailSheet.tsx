"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "motion/react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { MessageErreur } from "@/components/commun/MessageErreur";
import {
  Trash2,
  Plus,
  X,
  Car,
  Lock,
  Pencil,
  Save,
  Users,
  Maximize2,
  Minimize2,
} from "lucide-react";
import {
  modifierClient,
  supprimerClient,
  verifierDependancesClient,
} from "@/lib/clients/actions";
import type { Client } from "@/lib/types/client";

type SuggestionAdresse = {
  label: string;
  name: string;
  postcode: string;
  city: string;
};

type ClientDetailSheetProps = {
  client: Client | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ClientDetailSheet({
  client,
  open,
  onOpenChange,
}: ClientDetailSheetProps) {
  const router = useRouter();
  const [modeEdition, setModeEdition] = useState(false);
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [elargi, setElargi] = useState(false);

  const [numero, setNumero] = useState("");
  const [societe, setSociete] = useState("");
  const [adresses, setAdresses] = useState<string[]>([""]);
  const [codePostal, setCodePostal] = useState("");
  const [ville, setVille] = useState("");
  const [pays, setPays] = useState("");
  const [telephone, setTelephone] = useState("");
  const [portable, setPortable] = useState("");
  const [note, setNote] = useState("");
  const [accesFord, setAccesFord] = useState(false);
  const [actif, setActif] = useState(true);
  const [dependances, setDependances] = useState({ commandes: 0, factures: 0 });

  const [suggestions, setSuggestions] = useState<SuggestionAdresse[]>([]);
  const [suggestionsVisibles, setSuggestionsVisibles] = useState(false);

  useEffect(() => {
    if (!client) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- réinitialise tous les champs à chaque ouverture/changement de client, nécessaire pour repartir sur les bonnes valeurs
    setNumero(client.numeroClient);
    setSociete(client.nomSociete ?? "");
    setAdresses(
      client.adresses && client.adresses.length > 0 ? client.adresses : [""],
    );
    setCodePostal(client.codePostal ?? "");
    setVille(client.ville ?? "");
    setPays(client.pays ?? "");
    setTelephone(client.telephone ?? "");
    setPortable(client.portable ?? "");
    setNote(client.note ?? "");
    setAccesFord(client.typesClient?.includes("FORD") ?? false);
    setActif(client.actif);
    setModeEdition(false);
    setErreur(null);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'agrandissement ne doit pas persister d'un client à l'autre
    setElargi(false);

    verifierDependancesClient(client.id).then(setDependances);
  }, [client, open]);

  useEffect(() => {
    const premiereAdresse = adresses[0] ?? "";
    if (!modeEdition || premiereAdresse.trim().length < 3) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- early-return légitime, vide juste les suggestions quand le champ est trop court ou hors mode édition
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
  }, [adresses, modeEdition]);

  if (!client) return null;

  function selectionnerSuggestion(s: SuggestionAdresse) {
    setAdresses((prev) => {
      const copie = [...prev];
      copie[0] = s.name;
      return copie;
    });
    setCodePostal(s.postcode);
    setVille(s.city);
    setSuggestions([]);
    setSuggestionsVisibles(false);
  }

  function ajouterChampAdresse() {
    setAdresses((prev) => [...prev, ""]);
  }

  function supprimerChampAdresse(index: number) {
    setAdresses((prev) => prev.filter((_, i) => i !== index));
  }

  function modifierChampAdresse(index: number, valeur: string) {
    setAdresses((prev) => prev.map((a, i) => (i === index ? valeur : a)));
  }

  function handleEnregistrer() {
    setErreur(null);
    if (!numero.trim()) {
      setErreur("Le numéro client est obligatoire.");
      return;
    }

    setEnregistrementEnCours(true);
    modifierClient(client!.id, {
      numeroClient: numero,
      nomSociete: societe,
      adresses,
      codePostal,
      ville,
      pays,
      telephone,
      portable,
      note,
      typesClient: accesFord ? ["FORD"] : [],
      actif,
    }).then((resultat) => {
      setEnregistrementEnCours(false);
      if (resultat.success) {
        toast.success("Client modifié avec succès.");
        setModeEdition(false);
        onOpenChange(false);
        router.refresh();
      } else {
        setErreur(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

  function handleConfirmerSuppression() {
    setSuppressionEnCours(true);
    supprimerClient(client!.id).then((resultat) => {
      setSuppressionEnCours(false);
      if (resultat.success) {
        toast.success("Client supprimé avec succès.");
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(resultat.message ?? "Une erreur est survenue.");
      }
    });
  }

  const badgesEtIdentite = (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {client.actif ? (
          <Badge className="bg-primary text-primary-foreground hover:bg-primary">
            Actif
          </Badge>
        ) : (
          <Badge variant="destructive">Suspendu</Badge>
        )}
        {client.typesClient?.includes("FORD") && (
          <Badge variant="secondary">
            <Car className="size-3" aria-hidden="true" />
            FORD
          </Badge>
        )}
      </div>

      <Separator />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="numero">Numéro client</Label>
        {modeEdition ? (
          <Input
            id="numero"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
          />
        ) : (
          <p className="text-sm font-medium">{client.numeroClient}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5">
          <Label>Email</Label>
          <Lock
            className="size-3 text-muted-foreground"
            aria-hidden="true"
          />{" "}
        </div>
        <p className="text-sm text-muted-foreground">{client.email}</p>
        <p className="text-xs text-muted-foreground">
          Lié au compte de connexion, non modifiable ici.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="societe">Nom de la société</Label>
        {modeEdition ? (
          <Input
            id="societe"
            value={societe}
            onChange={(e) => setSociete(e.target.value)}
          />
        ) : (
          <p className="text-sm">{client.nomSociete || "—"}</p>
        )}
      </div>
    </div>
  );

  const statutCompte = modeEdition ? (
    <div className="flex flex-col gap-4">
      <Separator />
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
      <div className="flex items-center justify-between rounded-md border p-3">
        <Label htmlFor="actif" className="cursor-pointer">
          Compte actif
        </Label>
        <Switch id="actif" checked={actif} onCheckedChange={setActif} />
      </div>
    </div>
  ) : null;

  const adresseComplete = (
    <div className="flex flex-col gap-4">
      <Separator />

      <div className="flex flex-col gap-2">
        <Label>Adresse</Label>
        {modeEdition ? (
          adresses.map((adresse, index) => (
            <div key={index} className="relative flex items-center gap-2">
              <Input
                placeholder={
                  index === 0
                    ? "Commencez à taper l'adresse..."
                    : `Complément d'adresse ${index + 1}`
                }
                value={adresse}
                onChange={(e) => modifierChampAdresse(index, e.target.value)}
                onFocus={() => index === 0 && setSuggestionsVisibles(true)}
                onBlur={() =>
                  index === 0 &&
                  setTimeout(() => setSuggestionsVisibles(false), 150)
                }
                autoComplete="off"
              />
              {adresses.length > 1 && (
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="cursor-pointer"
                    onClick={() => supprimerChampAdresse(index)}
                  >
                    <X className="size-4" />
                  </Button>
                </motion.div>
              )}
              {index === 0 && suggestionsVisibles && suggestions.length > 0 && (
                <ul className="absolute top-full z-10 mt-1 w-full rounded-md border bg-popover shadow-md">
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
          ))
        ) : client.adresses && client.adresses.length > 0 ? (
          <div className="text-sm">
            {client.adresses.map((a, i) => (
              <p key={i}>{a}</p>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">—</p>
        )}
        {modeEdition && (
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="w-fit"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="cursor-pointer"
              onClick={ajouterChampAdresse}
            >
              <Plus className="size-3.5" aria-hidden="true" /> Ajouter une ligne
              d&apos;adresse
            </Button>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="codePostal">Code postal</Label>
          {modeEdition ? (
            <Input
              id="codePostal"
              value={codePostal}
              onChange={(e) => setCodePostal(e.target.value)}
            />
          ) : (
            <p className="text-sm">{client.codePostal || "—"}</p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ville">Ville</Label>
          {modeEdition ? (
            <Input
              id="ville"
              value={ville}
              onChange={(e) => setVille(e.target.value)}
            />
          ) : (
            <p className="text-sm">{client.ville || "—"}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="pays">Pays</Label>
        {modeEdition ? (
          <Input
            id="pays"
            value={pays}
            onChange={(e) => setPays(e.target.value)}
          />
        ) : (
          <p className="text-sm">{client.pays || "—"}</p>
        )}
      </div>
    </div>
  );

  const contactEtParametres = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="telephone">Téléphone</Label>
          {modeEdition ? (
            <Input
              id="telephone"
              type="tel"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />
          ) : (
            <p className="text-sm">{client.telephone || "—"}</p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="portable">Portable</Label>
          {modeEdition ? (
            <Input
              id="portable"
              type="tel"
              value={portable}
              onChange={(e) => setPortable(e.target.value)}
            />
          ) : (
            <p className="text-sm">{client.portable || "—"}</p>
          )}
        </div>
      </div>
      <Separator />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="note">Note</Label>
        {modeEdition ? (
          <Textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
        ) : (
          <p className="whitespace-pre-line text-sm text-muted-foreground">
            {client.note || "—"}
          </p>
        )}
      </div>
      {erreur && <MessageErreur message={erreur} />}{" "}
    </div>
  );

  const boutonsAction = modeEdition ? (
    <div className="flex gap-2">
      <motion.div
        className="flex-1"
        whileHover={!enregistrementEnCours ? { scale: 1.02 } : undefined}
        whileTap={!enregistrementEnCours ? { scale: 0.98 } : undefined}
      >
        <Button
          variant="outline"
          className="w-full cursor-pointer"
          disabled={enregistrementEnCours}
          onClick={() => setModeEdition(false)}
        >
          <X className="size-4" />
          Annuler
        </Button>
      </motion.div>
      <motion.div
        className="flex-1"
        whileHover={!enregistrementEnCours ? { scale: 1.02 } : undefined}
        whileTap={!enregistrementEnCours ? { scale: 0.98 } : undefined}
      >
        <Button
          className="w-full cursor-pointer"
          onClick={handleEnregistrer}
          disabled={enregistrementEnCours}
        >
          {enregistrementEnCours ? (
            <Spinner className="size-4" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          Enregistrer
        </Button>
      </motion.div>
    </div>
  ) : (
    <div className="flex gap-2">
      <motion.div
        className="flex-1"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button
          className="w-full cursor-pointer"
          onClick={() => setModeEdition(true)}
        >
          <Pencil className="size-4" aria-hidden="true" /> Modifier
        </Button>
      </motion.div>

      {dependances.commandes > 0 || dependances.factures > 0 ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                className="cursor-not-allowed opacity-50"
                onClick={(e) => e.preventDefault()}
              />
            }
          >
            <Trash2
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />{" "}
          </TooltipTrigger>
          <TooltipContent>
            Impossible de supprimer : ce client a un historique de commandes ou
            factures. Désactivez-le à la place.
          </TooltipContent>
        </Tooltip>
      ) : (
        <AlertDialog>
          <AlertDialogTrigger
            render={
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground"
              />
            }
          >
            <Trash2
              className="size-4 text-destructive"
              aria-hidden="true"
            />{" "}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Supprimer ce client ?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette action est irréversible. Le client{" "}
                <strong>{client.nomSociete || client.numeroClient}</strong> et
                son compte de connexion seront définitivement supprimés.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <AlertDialogCancel className="cursor-pointer">
                  <X className="size-4" />
                  Annuler
                </AlertDialogCancel>
              </motion.div>
              <motion.div
                whileHover={!suppressionEnCours ? { scale: 1.03 } : undefined}
                whileTap={!suppressionEnCours ? { scale: 0.97 } : undefined}
              >
                <AlertDialogAction
                  className="cursor-pointer bg-destructive hover:bg-destructive/90"
                  disabled={suppressionEnCours}
                  onClick={(e) => {
                    e.preventDefault();
                    handleConfirmerSuppression();
                  }}
                >
                  {suppressionEnCours ? (
                    <Spinner className="size-4" />
                  ) : (
                    <Trash2 className="size-4" aria-hidden="true" />
                  )}
                  Supprimer
                </AlertDialogAction>
              </motion.div>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={`flex w-full flex-col sm:!max-w-xl ${elargi ? "md:!max-w-6xl" : ""}`}
        showCloseButton={false}
      >
        <SheetHeader className="flex-row items-center justify-between bg-primary py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
              <Users
                className="size-5 text-primary-foreground"
                aria-hidden="true"
              />{" "}
            </div>
            <div className="flex min-w-0 flex-col">
              <SheetTitle className="truncate text-primary-foreground">
                {client.nomSociete || `Client ${client.numeroClient}`}
              </SheetTitle>
              <p className="truncate text-sm text-primary-foreground/80">
                {client.numeroClient}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setElargi((v) => !v)}
              className="hidden cursor-pointer items-center justify-center rounded-md p-2 text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground md:flex"
              aria-label={elargi ? "Réduire" : "Agrandir"}
            >
              {elargi ? (
                <Minimize2 className="size-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="size-4" aria-hidden="true" />
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onOpenChange(false)}
              className="flex cursor-pointer items-center justify-center rounded-md p-2 text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
              aria-label="Fermer"
            >
              <X className="size-4" aria-hidden="true" />{" "}
            </motion.button>
          </div>
        </SheetHeader>

        {!elargi ? (
          // Mode normal — mise en page verticale classique, inchangée
          <>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4">
              {badgesEtIdentite}
              {statutCompte}
              {adresseComplete}
              <Separator />
              {contactEtParametres}
            </div>
            <div className="border-t p-4">{boutonsAction}</div>
          </>
        ) : (
          // Mode élargi — 2 colonnes
          <div className="flex flex-1 overflow-hidden">
            <div className="flex w-full flex-col gap-4 overflow-y-auto px-4 py-4 md:w-1/2">
              {badgesEtIdentite}
              {statutCompte}
              {adresseComplete}
            </div>

            <Separator orientation="vertical" className="hidden md:block" />

            <div className="hidden w-1/2 flex-col overflow-y-auto md:flex">
              <div className="flex-1 px-4 py-4">{contactEtParametres}</div>
              <div className="border-t p-4">{boutonsAction}</div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
