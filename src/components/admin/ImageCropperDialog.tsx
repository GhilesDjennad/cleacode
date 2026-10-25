"use client";

import { useState, useCallback } from "react";
import Cropper, { type Area } from "react-easy-crop";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { motion } from "motion/react";
import { Check, X, ZoomIn, RotateCw, Minus, Plus } from "lucide-react";
import { recadrerImage } from "@/lib/images/cropImage";
import { toast } from "sonner";

type ImageCropperDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageSrc: string | null;
  onValider: (blob: Blob) => void;
};

export function ImageCropperDialog({
  open,
  onOpenChange,
  imageSrc,
  onValider,
}: ImageCropperDialogProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [zoneRecadree, setZoneRecadree] = useState<Area | null>(null);
  const [traitementEnCours, setTraitementEnCours] = useState(false);

  const onCropComplete = useCallback((_: Area, zonePixels: Area) => {
    setZoneRecadree(zonePixels);
  }, []);

  function ajusterZoom(delta: number) {
    setZoom((z) => Math.min(3, Math.max(1, Number((z + delta).toFixed(1)))));
  }

  async function handleValider() {
    if (!imageSrc || !zoneRecadree) return;
    setTraitementEnCours(true);
    try {
      const blob = await recadrerImage(imageSrc, zoneRecadree, rotation);
      onValider(blob);
      onOpenChange(false);
    } catch (err) {
      console.error("Erreur lors du recadrage:", err);
      toast.error(
        "Impossible de recadrer cette image (problème d'accès à l'image existante). Réessayez ou contactez le support.",
      );
    } finally {
      setTraitementEnCours(false);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Recadrer la photo</DialogTitle>
        </DialogHeader>

        <div className="relative h-80 w-full overflow-hidden rounded-md bg-muted">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={1}
              cropShape="rect"
              showGrid
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
              onCropComplete={onCropComplete}
            />
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <ZoomIn
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Slider
              value={[zoom]}
              min={1}
              max={3}
              step={0.1}
              onValueChange={(v) =>
                setZoom(Array.isArray(v) ? v[0] : (v as number))
              }
              className="flex-1 cursor-pointer"
            />
            <div className="flex shrink-0 gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="cursor-pointer"
                onClick={() => ajusterZoom(-0.1)}
                disabled={zoom <= 1}
              >
                <Minus className="size-3" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="cursor-pointer"
                onClick={() => ajusterZoom(0.1)}
                disabled={zoom >= 3}
              >
                <Plus className="size-3" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <RotateCw
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Slider
              value={[rotation]}
              min={-180}
              max={180}
              step={1}
              onValueChange={(v) =>
                setRotation(Array.isArray(v) ? v[0] : (v as number))
              }
              className="flex-1 cursor-pointer"
            />
            <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
              {rotation}°
            </span>
          </div>
        </div>

        <DialogFooter>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => onOpenChange(false)}
              disabled={traitementEnCours}
            >
              <X className="size-4" aria-hidden="true" />
              Annuler
            </Button>
          </motion.div>
          <motion.div
            whileHover={!traitementEnCours ? { scale: 1.03 } : undefined}
            whileTap={!traitementEnCours ? { scale: 0.97 } : undefined}
          >
            <Button
              className="cursor-pointer"
              onClick={handleValider}
              disabled={traitementEnCours || !zoneRecadree}
            >
              <Check className="size-4" aria-hidden="true" />
              Valider
            </Button>
          </motion.div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
