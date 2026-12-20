import { useEffect } from "react";

// Bloque le défilement de la page derrière une fenêtre (jeu des pronostics, offre d'un cadeau…).
// `overflow: hidden` seul ne suffit pas sur iPhone : on fige le <body> en position fixe à
// l'endroit où l'on était, puis on revient exactement au même endroit à la fermeture.
let locks = 0;
let savedY = 0;

function lock() {
  if (locks++ > 0) return;
  savedY = window.scrollY;
  const b = document.body.style;
  b.position = "fixed";
  b.top = `-${savedY}px`;
  b.left = "0";
  b.right = "0";
  b.width = "100%";
  b.overflow = "hidden";
}

function unlock() {
  if (--locks > 0) return;
  const b = document.body.style;
  b.position = b.top = b.left = b.right = b.width = b.overflow = "";
  window.scrollTo({ top: savedY, behavior: "instant" });
}

export function useScrollLock() {
  useEffect(() => {
    lock();
    return unlock;
  }, []);
}
