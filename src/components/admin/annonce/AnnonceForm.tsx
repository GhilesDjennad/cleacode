"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import type { AnnonceSite } from "@/lib/types/annonce";
import { motion } from "motion/react";
import { Megaphone, Save, Eye, TriangleAlert } from "lucide-react";

type AnnonceFormProps = {
  annonce: AnnonceSite;
};

const LIMITE_CARACTERES = 150;

export function AnnonceForm({ annonce }: AnnonceFormProps) {
  const [actif, setActif] = useState(annonce.actif);
  const [message, setMessage] = useState(annonce.message ?? "");
  const [enregistrement, setEnregistrement] = useState(false);

  async function handleEnregistrer() {
    setEnregistrement(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("annonce_site")
      .update({ actif, message })
      .eq("id", 1);

    if (error) {
      toast.error("Une erreur est survenue, réessayez plus tard.");
    } else {
      toast.success("Annonce mise à jour avec succès.");
    }
    setEnregistrement(false);
  }

  const messageVide = message.trim() === "";
  const tropLong = message.length > LIMITE_CARACTERES;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
      {/* Réglages */}
      <div className="flex flex-col gap-6 rounded-lg border p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Megaphone className="size-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">Bannière d&apos;annonce</h2>
            <p className="text-sm text-muted-foreground">
              Affichée en haut de toutes les pages du site public.
            </p>
          </div>
        </div>

        <Separator />

        <div className="flex items-center gap-3">
          <Switch checked={actif} onCheckedChange={setActif} />
          <Label>Afficher la bannière sur le site</Label>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="message">Message affiché</Label>
          <Textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Ex: Fermeture exceptionnelle du 10 au 20 août."
          />
          <p
            className={`text-right text-xs ${
              tropLong ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {message.length} / {LIMITE_CARACTERES} caractères
            {tropLong && " - risque de débordement sur mobile"}
          </p>
        </div>

        <motion.div
          className="w-full sm:w-fit"
          whileHover={!enregistrement ? { scale: 1.03 } : undefined}
          whileTap={!enregistrement ? { scale: 0.97 } : undefined}
          transition={{ duration: 0.2 }}
        >
          <Button
            onClick={handleEnregistrer}
            disabled={enregistrement}
            className="w-full cursor-pointer sm:w-auto"
          >
            {enregistrement ? (
              <Spinner className="size-4" />
            ) : (
              <Save className="size-4" />
            )}
            Enregistrer
          </Button>
        </motion.div>
      </div>

      {/* Aperçu */}
      <div className="flex flex-col gap-6 rounded-lg border p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Eye className="size-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">Aperçu</h2>
            <p className="text-sm text-muted-foreground">
              Ce que verront vos visiteurs.
            </p>
          </div>
        </div>

        <Separator />

        {actif && !messageVide ? (
          <div
            className="w-full overflow-hidden rounded-md py-1"
            style={{
              background:
                "repeating-linear-gradient(45deg, #facc15, #facc15 20px, #111827 20px, #111827 40px)",
            }}
          >
            <div className="mx-auto flex items-start justify-center gap-2 bg-gray-900 px-4 py-2 text-center text-sm font-bold text-white">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-400" />
              <span className="max-w-3xl">{message}</span>
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-400" />
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
            {actif
              ? "Écrivez un message pour voir l'aperçu."
              : "La bannière n'est pas affichée sur le site actuellement."}
          </div>
        )}
      </div>
    </div>
  );
}
