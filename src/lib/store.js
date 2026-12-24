"use client";
import { createContext, useContext, useEffect, useState } from "react";

export function useSaved(key, initial) {
  const [v, set] = useState(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const s = localStorage.getItem(key); if (s) set(JSON.parse(s)); } catch {}
    setReady(true);
  }, [key]);
  useEffect(() => { if (ready) try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v, ready]);
  return [v, set];
}
export const Ctx = createContext(null);
export const useShop = () => useContext(Ctx);
