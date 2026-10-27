"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { KeyRound } from "lucide-react";
import {
  useCart,
  getLigneId,
  getLigneLibelle,
  getLigneImage,
  getLignePrixUnitaire,
  getLigneSupplement,
} from "@/lib/catalogue/CartContext";
import { creerSessionPaiement } from "@/lib/catalogue/actions";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
import { Spinner } from "@/components/ui/spinner";
import { Suspense } from "react";
import { motion } from "motion/react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { verifierHumain } from "@/lib/devis/actions";
import { MessageErreur } from "@/components/commun/MessageErreur";

const INDICATIFS = [
  { code: "+33", pays: "France", drapeau: "🇫🇷" },
  { code: "+32", pays: "Belgique", drapeau: "🇧🇪" },
  { code: "+41", pays: "Suisse", drapeau: "🇨🇭" },
  { code: "+352", pays: "Luxembourg", drapeau: "🇱🇺" },
  { code: "+377", pays: "Monaco", drapeau: "🇲🇨" },
  { code: "+376", pays: "Andorre", drapeau: "🇦🇩" },
  { code: "+49", pays: "Allemagne", drapeau: "🇩🇪" },
  { code: "+34", pays: "Espagne", drapeau: "🇪🇸" },
  { code: "+39", pays: "Italie", drapeau: "🇮🇹" },
  { code: "+44", pays: "Royaume-Uni", drapeau: "🇬🇧" },
  { code: "+351", pays: "Portugal", drapeau: "🇵🇹" },
  { code: "+31", pays: "Pays-Bas", drapeau: "🇳🇱" },
  { code: "+353", pays: "Irlande", drapeau: "🇮🇪" },
  { code: "+43", pays: "Autriche", drapeau: "🇦🇹" },
  { code: "+1", pays: "États-Unis / Canada", drapeau: "🇺🇸" },
  { code: "+212", pays: "Maroc", drapeau: "🇲🇦" },
  { code: "+213", pays: "Algérie", drapeau: "🇩🇿" },
  { code: "+216", pays: "Tunisie", drapeau: "🇹🇳" },
  { code: "+221", pays: "Sénégal", drapeau: "🇸🇳" },
  { code: "+225", pays: "Côte d'Ivoire", drapeau: "🇨🇮" },
  { code: "", pays: "Autre", drapeau: "🌍" },
];

type SuggestionAdresse = {
  label: string;
  name: string;
  postcode: string;
  city: string;
};

function CommandeContenu() {
  const { lignes, total } = useCart();

  const [coordonnees, setCoordonnees] = useState({
    nom: "",
    prenom: "",
    email: "",
    indicatif: "+33",
    telephone: "",
    rue: "",
    ville: "",
    codePostal: "",
  });

  const [suggestions, setSuggestions] = useState<SuggestionAdresse[]>([]);
  const [suggestionsVisibles, setSuggestionsVisibles] = useState(false);

  const [isPending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);

  const [jeton, setJeton] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [champPiege, setChampPiege] = useState("");

  const searchParams = useSearchParams();
  const commandeAnnulee = searchParams.get("annule") === "1";

  // Autocomplétion d'adresse via l'API Adresse du gouvernement français
  useEffect(() => {
    if (coordonnees.rue.trim().length < 3) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- early-return légitime, vide juste les suggestions quand le champ est trop court pour chercher
      setSuggestions([]);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(coordonnees.rue)}&limit=5`,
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
  }, [coordonnees.rue]);

  function selectionnerSuggestion(s: SuggestionAdresse) {
    setCoordonnees((p) => ({
      ...p,
      rue: s.name,
      codePostal: s.postcode,
      ville: s.city,
    }));
    setSuggestions([]);
    setSuggestionsVisibles(false);
  }

  if (lignes.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="mb-4 text-2xl font-bold sm:text-3xl">
          Récapitulatif de commande
        </h1>
        <p className="text-muted-foreground">Votre panier est vide.</p>
      </main>
    );
  }

  function handlePayer() {
    setErreur(null);

    if (
      !coordonnees.nom.trim() ||
      !coordonnees.prenom.trim() ||
      !coordonnees.email.trim() ||
      !coordonnees.telephone.trim() ||
      !coordonnees.rue.trim() ||
      !coordonnees.codePostal.trim() ||
      !coordonnees.ville.trim()
    ) {
      setErreur("Merci de remplir toutes vos coordonnées avant de payer.");
      return;
    }

    const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(coordonnees.email);
    if (!emailValide) {
      setErreur("L'adresse email saisie n'est pas valide.");
      return;
    }

    const telephoneValide = /^[0-9\s.-]{6,}$/.test(coordonnees.telephone);
    if (!telephoneValide) {
      setErreur("Le numéro de téléphone saisi n'est pas valide.");
      return;
    }

    if (
      coordonnees.indicatif === "+33" &&
      !/^\d{5}$/.test(coordonnees.codePostal)
    ) {
      setErreur("Le code postal doit contenir 5 chiffres.");
      return;
    }

    const numeroSansZero = coordonnees.indicatif
      ? coordonnees.telephone.replace(/^0+/, "")
      : coordonnees.telephone;
    const telephoneComplet = coordonnees.indicatif
      ? `${coordonnees.indicatif} ${numeroSansZero}`.trim()
      : coordonnees.telephone.trim();

    startTransition(async () => {
      // 1. Prouver qu'on est humain (jeton à usage unique -> cookie signé)
      if (!jeton) {
        setErreur(
          "Vérification anti-robot en cours, réessayez dans un instant.",
        );
        return;
      }
      const humain = await verifierHumain(jeton);
      setJeton(null);
      turnstileRef.current?.reset();
      if (!humain.success) {
        setErreur(
          humain.message ?? "Vérification anti-robot échouée. Réessayez.",
        );
        return;
      }

      // 2. Créer la commande et partir vers Stripe
      const resultat = await creerSessionPaiement(
        lignes.map((ligne) => ({
          reference: ligne.produit.reference,
          quantite: ligne.quantite,
          justificatifs: ligne.justificatifs,
        })),
        {
          nom: coordonnees.nom,
          prenom: coordonnees.prenom,
          email: coordonnees.email,
          telephone: telephoneComplet,
          rue: coordonnees.rue,
          codePostal: coordonnees.codePostal,
          ville: coordonnees.ville,
        },
        champPiege,
      );
      // Si tout va bien, redirect() a déjà emmené le client sur Stripe
      setErreur(resultat.message);
    });
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">
        Finaliser ma commande
      </h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        {/* Colonne gauche — coordonnées */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Vos coordonnées</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nom">Nom</Label>
              <Input
                id="nom"
                value={coordonnees.nom}
                onChange={(e) =>
                  setCoordonnees((p) => ({ ...p, nom: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="prenom">Prénom</Label>
              <Input
                id="prenom"
                value={coordonnees.prenom}
                onChange={(e) =>
                  setCoordonnees((p) => ({ ...p, prenom: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={coordonnees.email}
                onChange={(e) =>
                  setCoordonnees((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="telephone">Téléphone</Label>
              <div className="flex gap-2">
                <Select
                  value={coordonnees.indicatif}
                  onValueChange={(val) =>
                    setCoordonnees((p) => ({ ...p, indicatif: val ?? "" }))
                  }
                >
                  <SelectTrigger className="w-24 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INDICATIFS.map((i) => (
                      <SelectItem key={i.pays} value={i.code}>
                        {i.drapeau} {i.code || "Autre"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  id="telephone"
                  type="tel"
                  className="flex-1"
                  value={coordonnees.telephone}
                  onChange={(e) =>
                    setCoordonnees((p) => ({
                      ...p,
                      telephone: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            {/* Adresse avec autocomplétion */}
            <div className="relative flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="rue">Adresse</Label>
              <Input
                id="rue"
                value={coordonnees.rue}
                onChange={(e) =>
                  setCoordonnees((p) => ({ ...p, rue: e.target.value }))
                }
                onFocus={() => setSuggestionsVisibles(true)}
                onBlur={() =>
                  setTimeout(() => setSuggestionsVisibles(false), 150)
                }
                autoComplete="off"
                placeholder="Commencez à taper votre adresse..."
              />
              {suggestionsVisibles && suggestions.length > 0 && (
                <ul className="absolute top-full z-10 mt-1 w-full rounded-md border bg-popover shadow-md">
                  {suggestions.map((s) => (
                    <li key={s.label}>
                      <button
                        type="button"
                        className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                        onClick={() => selectionnerSuggestion(s)}
                      >
                        {s.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-muted-foreground">
                Adresse non trouvée ? Vous pouvez la saisir manuellement, ainsi
                que le code postal et la ville ci-dessous.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="codePostal">Code postal</Label>
              <Input
                id="codePostal"
                value={coordonnees.codePostal}
                onChange={(e) =>
                  setCoordonnees((p) => ({
                    ...p,
                    codePostal: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ville">Ville</Label>
              <Input
                id="ville"
                value={coordonnees.ville}
                onChange={(e) =>
                  setCoordonnees((p) => ({ ...p, ville: e.target.value }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Colonne droite — résumé de commande, sticky */}
        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="text-base">Résumé de la commande</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              {lignes.map((ligne) => {
                const ligneId = getLigneId(ligne);
                const libelle = getLigneLibelle(ligne);
                const image = getLigneImage(ligne);
                const urlImage = getUrlPhotoCleBrevetee(image);
                const prixUnitaire = getLignePrixUnitaire(ligne);
                const supplement = getLigneSupplement(ligne);

                return (
                  <div key={ligneId} className="flex items-center gap-3">
                    <div className="relative aspect-square w-12 shrink-0 overflow-hidden rounded-md border bg-white">
                      {urlImage ? (
                        <Image
                          src={urlImage}
                          alt={libelle}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <KeyRound className="size-5 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-medium leading-tight">{libelle}</p>
                      <p className="text-xs text-muted-foreground">
                        Qté {ligne.quantite}
                      </p>
                      {supplement > 0 && (
                        <p className="text-xs text-muted-foreground">
                          + Supplément sans carte : {supplement.toFixed(2)} €
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-semibold">
                      {(prixUnitaire * ligne.quantite).toFixed(2)} €
                    </span>
                  </div>
                );
              })}
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-primary">
                {total.toFixed(2)} €
              </span>
            </div>

            {commandeAnnulee && (
              <div className="rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
                {" "}
                Le paiement a été annulé. Votre panier est toujours disponible,
                vous pouvez réessayer quand vous voulez.
              </div>
            )}
            <MessageErreur message={erreur} />
            <Turnstile
              ref={turnstileRef}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
              options={{ theme: "light" }}
              onSuccess={setJeton}
              onExpire={() => setJeton(null)}
              onError={() => setJeton(null)}
            />

            {/* Champ piège : invisible pour un humain, rempli par les robots */}
            <div
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
            >
              <label htmlFor="siteWeb">Ne pas remplir</label>
              <input
                id="siteWeb"
                name="siteWeb"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={champPiege}
                onChange={(e) => setChampPiege(e.target.value)}
              />
            </div>
            <motion.div
              whileHover={!isPending ? { scale: 1.02 } : undefined}
              whileTap={!isPending ? { scale: 0.98 } : undefined}
            >
              <Button
                size="lg"
                className="w-full cursor-pointer"
                onClick={handlePayer}
                disabled={isPending || !jeton}
              >
                {isPending && <Spinner className="size-4" />}
                Payer {total.toFixed(2)} €
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </div>
    </motion.main>
  );
}

export default function CommandePage() {
  return (
    <Suspense fallback={null}>
      <CommandeContenu />
    </Suspense>
  );
}
