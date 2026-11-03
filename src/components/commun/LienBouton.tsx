import Link from "next/link";
import type { ComponentProps } from "react";
import type { VariantProps } from "class-variance-authority";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LienBoutonProps = ComponentProps<typeof Link> &
  VariantProps<typeof buttonVariants>;

// Lien qui a l'apparence d'un bouton. On évite <Button render={<Link />}> :
// Base UI imposerait role="button" et le lien perdrait son rôle de lien.
export function LienBouton({
  variant,
  size,
  className,
  ...props
}: LienBoutonProps) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
