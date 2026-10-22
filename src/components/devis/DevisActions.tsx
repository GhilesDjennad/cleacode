"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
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
import { creerSessionPaiementDevis, refuserDevis } from "@/lib/devis/actions";

type DevisActionsProps = {
  demandeId: string;
};

export function DevisActions({ demandeId }: DevisActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [refusEnCours, setRefusEnCours] = useState(false);

  function handlePayer() {
    startTransition(() => {
      creerSessionPaiementDevis(demandeId);
    });
  }

  function handleConfirmerRefus() {
    setRefusEnCours(true);
    startTransition(async () => {
      const resultat = await refuserDevis(demandeId);
      if (resultat.success) {
        toast.success("Devis décliné.");
        router.refresh();
      } else {
        toast.error("Une erreur est survenue.");
      }
      setRefusEnCours(false);
    });
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <Button size="lg" onClick={handlePayer} disabled={isPending}>
        {isPending && <Spinner className="size-4" />}
        Payer
      </Button>

      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="outline" />}>
          Refuser ce devis
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Refuser ce devis ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est définitive. Vous pourrez toujours nous
              recontacter directement si besoin.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              disabled={refusEnCours}
              onClick={(e) => {
                e.preventDefault();
                handleConfirmerRefus();
              }}
            >
              {refusEnCours && <Spinner className="size-4" />}
              Confirmer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
