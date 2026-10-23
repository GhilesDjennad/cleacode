"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ActualiserButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
      <Button
        variant="outline"
        size="sm"
        className="cursor-pointer"
        onClick={handleClick}
        disabled={isPending}
      >
        <RefreshCw
          className={`size-4 ${isPending ? "animate-spin" : ""}`}
          aria-hidden="true"
        />
        Actualiser
      </Button>
    </motion.div>
  );
}
