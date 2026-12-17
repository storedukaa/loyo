"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Relit la page toutes les 4 secondes pendant 3 minutes, le temps que SaSPay confirme. */
export function Rafraichir() {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      if (n > 45) clearInterval(t);
      else router.refresh();
    }, 4000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
