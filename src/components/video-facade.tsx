"use client";

import { useEffect, useRef } from "react";
import { videoFacade } from "@/config/visuels";

/** Joue la vidéo une seule fois quand elle entre à l'écran, puis reste sur la façade allumée. */
export function VideoFacade() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.addEventListener("loadedmetadata", () => (video.currentTime = video.duration), { once: true });
      video.load();
      return;
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          video.play().catch(() => {});
          obs.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(video);
    return () => obs.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className="aspect-[4/5] w-full rounded-xl object-cover sm:aspect-video"
      src={videoFacade.src}
      poster={videoFacade.affiche}
      muted
      playsInline
      preload="metadata"
      aria-label={videoFacade.alt}
    />
  );
}
