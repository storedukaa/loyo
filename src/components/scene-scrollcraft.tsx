"use client";

import Script from "next/script";
import { useEffect } from "react";

type Moteur = { mount: (racine: Element) => unknown };

function monter() {
  const moteur = (window as unknown as { ScrollCraft?: Moteur }).ScrollCraft;
  const racine = document.getElementById("scene");
  if (!moteur || !racine || racine.hasAttribute("data-sc-monte")) return;
  racine.setAttribute("data-sc-monte", "");
  moteur.mount(racine);
}

/**
 * Charge le moteur scrollcraft (public/scrollcraft, jamais modifié) et le monte une fois
 * sur #scene. Les liens de la vitrine rechargent la page, donc un seul moteur par visite.
 */
export function SceneScrollcraft() {
  useEffect(monter, []);
  return <Script src="/scrollcraft/scrollcraft.js" strategy="afterInteractive" onReady={monter} />;
}
