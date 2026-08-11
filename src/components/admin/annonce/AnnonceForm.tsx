"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { createClient } from "@/lib/supabase/client";
import type { AnnonceSite } from "@/lib/types/annonce";
import { motion } from "motion/react";
import { Save } from "lucide-react";

type AnnonceFormProps = {
  annonce: AnnonceSite;
};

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

  return (
    <div className="flex max-w-xl flex-col gap-6">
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
  );
}
