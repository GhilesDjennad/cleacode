"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { KeyRound } from "lucide-react";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";

export const columns: ColumnDef<CleBrevetee>[] = [
  {
    accessorKey: "image",
    header: "Image",
    cell: ({ row }) => {
      const cle = row.original;
      const urlImage = getUrlPhotoCleBrevetee(cle.image);
      return (
        <div className="relative size-10 overflow-hidden rounded bg-muted">
          {urlImage ? (
            <Image
              src={urlImage}
              alt={cle.modele}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <KeyRound
                className="size-4 text-muted-foreground/40"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "reference",
    header: "Référence",
  },
  {
    accessorKey: "marquePrincipale",
    header: "Marque",
  },
  {
    accessorKey: "modele",
    header: "Modèle",
  },
  {
    accessorKey: "prix",
    header: "Prix",
    cell: ({ row }) => `${row.original.prix} €`,
  },
  {
    accessorKey: "type",
    header: "Type",
  },
];
