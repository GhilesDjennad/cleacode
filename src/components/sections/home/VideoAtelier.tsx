"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

type VideoAtelierProps = {
  src: string;
  poster: string;
  // Texte affiché dans le cadre : il dit ce que montre la vidéo.
  legende: string;
  // Largeur rendue du cadre, pour que next/image choisisse la bonne taille.
  sizes: string;
  className?: string;
};

// Le visiteur a demandé moins d'animations ou d'économiser ses données : la
// vidéo ne démarre pas toute seule, il peut toujours la lancer avec le bouton.
function lectureAutomatiqueRefusee() {
  const mouvementReduit = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return mouvementReduit || connection?.saveData === true;
}

export function VideoAtelier({
  src,
  poster,
  legende,
  sizes,
  className,
}: VideoAtelierProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [enLecture, setEnLecture] = useState(false);
  // Devient vrai à la première image jouée : la vidéo recouvre alors l'image
  // d'attente, en fondu.
  const [videoPrete, setVideoPrete] = useState(false);
  // Le visiteur a mis en pause lui-même : plus aucune relance automatique.
  const pauseVoulue = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Lecture seulement quand le cadre est à l'écran : hors de l'écran, la
    // vidéo s'arrête et ne consomme plus rien.
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (!entree?.isIntersecting) {
          video.pause();
          return;
        }
        if (pauseVoulue.current || lectureAutomatiqueRefusee()) return;
        video.play().catch(() => undefined);
      },
      { threshold: 0.25 },
    );
    observateur.observe(video);

    // Si le réglage « réduire les animations » est activé pendant la visite
    const mouvementReduit = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const surChangement = (e: MediaQueryListEvent) => {
      if (e.matches) video.pause();
    };
    mouvementReduit.addEventListener("change", surChangement);

    return () => {
      observateur.disconnect();
      mouvementReduit.removeEventListener("change", surChangement);
    };
  }, []);

  function basculerLecture() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      pauseVoulue.current = false;
      video.play().catch(() => undefined);
    } else {
      pauseVoulue.current = true;
      video.pause();
    }
  }

  return (
    <figure
      className={cn(
        "relative aspect-4/5 overflow-hidden rounded-2xl bg-muted outline -outline-offset-1 outline-black/10",
        className,
      )}
    >
      {/* Image d'attente : c'est elle que le navigateur affiche en premier, donc
          elle est optimisée et préchargée. */}
      <Image
        src={poster}
        alt=""
        fill
        preload
        sizes={sizes}
        className="object-cover"
      />
      {/* 1 px plus petite que l'image d'attente (sous le contour du cadre) : le
          navigateur garde ainsi l'image comme plus grand élément affiché (LCP)
          au lieu d'attendre la première image de la vidéo. */}
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        onPlay={() => setEnLecture(true)}
        onPause={() => setEnLecture(false)}
        onPlaying={() => setVideoPrete(true)}
        className={cn(
          "absolute inset-px size-[calc(100%-2px)] object-cover transition-opacity duration-700 motion-reduce:transition-none",
          videoPrete ? "opacity-100" : "opacity-0",
        )}
      />
      <figcaption className="absolute bottom-3 left-3 rounded-full bg-card/90 px-3 py-1.5 text-sm font-medium text-foreground shadow-sm">
        {legende}
      </figcaption>
      {/* Une vidéo qui tourne en boucle doit pouvoir être arrêtée (WCAG 2.2.2). */}
      <button
        type="button"
        onClick={basculerLecture}
        aria-label={enLecture ? "Mettre la vidéo en pause" : "Lire la vidéo"}
        className="absolute right-3 bottom-3 grid size-10 cursor-pointer place-items-center rounded-full bg-card/90 text-foreground shadow-sm transition-colors outline-none hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        {enLecture ? (
          <Pause aria-hidden="true" className="size-4" />
        ) : (
          <Play aria-hidden="true" className="size-4 translate-x-px" />
        )}
      </button>
    </figure>
  );
}
