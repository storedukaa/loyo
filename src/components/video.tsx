"use client";

import { useEffect, useRef } from "react";

type Props = {
  src: string;
  affiche: string;
  /** Image finale, montée à la place de la vidéo quand l'utilisateur limite les animations. */
  afficheFin?: string;
  description: string;
  className?: string;
  boucle?: boolean;
};

/**
 * Vidéo muette, chargée seulement quand elle approche de l'écran, jouée quand elle y entre.
 * Sans boucle, elle s'arrête sur sa dernière image. Respecte « réduire les animations ».
 */
export function Video({ src, affiche, afficheFin, description, className, boucle = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (afficheFin) video.poster = afficheFin;
      return;
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!video.src) video.src = src;
          video.play().catch(() => {});
        } else if (boucle) {
          video.pause();
        }
      },
      { threshold: 0.35, rootMargin: "200px 0px 0px 0px" },
    );
    obs.observe(video);
    return () => obs.disconnect();
  }, [src, afficheFin, boucle]);
  return (
    <video
      ref={ref}
      className={className}
      poster={affiche}
      muted
      playsInline
      loop={boucle}
      preload="none"
      aria-label={description}
    />
  );
}
