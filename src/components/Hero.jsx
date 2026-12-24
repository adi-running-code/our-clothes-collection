"use client";
import { AnimatePresence, motion, useMotionValue, useSpring, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { img, byId, money } from "../data/products";
import { useShop } from "../lib/store";

export const LOOKS = [
  { name: "The Evening Line", top: ["sovereign-sateen-shirt", "white"], bottom: ["regent-creased-pant", "grey"] },
  { name: "Off Duty", top: ["monolith-heavy-tee", "white"], bottom: ["foundry-baggy-denim", "navy"] },
  { name: "Field Layer", top: ["atrium-overshirt", "olive"], bottom: ["expedition-cargo", "beige"] },
  { name: "Soft Tailoring", top: ["harbour-henley", "maroon"], bottom: ["sartorial-pleat-trouser", "beige"] },
];
const DRIFT = [["drift-slub-tee","beige"],["pinstripe-counsel","navy"],["gallery-wide-denim","brown"],["meridian-pima-tee","sky"],["weekender-check","maroon"],["transit-cargo","grey"],["loft-stripe-shirt","white"],["heritage-lounge-pant","olive"]];

export default function Hero({ ready }) {
  const { open, goto } = useShop();
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (!ready || hold) return;
    const t = setInterval(() => setI((v) => (v + 1) % LOOKS.length), 5200);
    return () => clearInterval(t);
  }, [ready, hold]);
  const look = LOOKS[i];
  const px = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const py = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const { scrollY } = useScroll();
  const back = useTransform(scrollY, [0, 900], [0, 220]);
  const rise = (d) => ({ initial: { opacity: 0, y: 30 }, animate: ready ? { opacity: 1, y: 0 } : {}, transition: { delay: d, duration: 0.9 } });
  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden hero-bg"
      onPointerMove={(e) => { px.set((e.clientX / window.innerWidth - 0.5) * 22); py.set((e.clientY / window.innerHeight - 0.5) * -10); }}>
      <motion.div style={{ y: back }} className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-6 opacity-[0.11]" aria-hidden>
        {[0, 1].map((row) => (
          <div key={row} className={`drift ${row ? "drift-rev" : ""}`}>
            {[...DRIFT, ...DRIFT].map(([id, c], k) => <img key={k} src={img(id, c)} alt="" className="h-[34vh] w-auto" />)}
          </div>
        ))}
      </motion.div>
      <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 items-center gap-4 px-5 pb-10 pt-24 lg:grid-cols-[1.25fr_1.05fr_0.7fr]">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <motion.h2 {...rise(0.2)} className="font-display text-[clamp(2rem,3.6vw,3.6rem)] leading-[1.04]">HELLO SIR, WELCOME TO OUR COLLECTION.</motion.h2>
          <motion.p {...rise(0.45)} className="mt-5 text-lg text-smoke">Discover Your Style. Define Your Identity.</motion.p>
          <motion.div {...rise(0.65)} className="mt-8"><button className="btn-gold" onClick={() => goto("collections")}>EXPLORE COLLECTION</button></motion.div>
        </div>
        <div className="order-1 relative h-[52svh] lg:order-2 lg:h-[78svh]" style={{ perspective: 1400 }}>
          <div className="spot" />
          <AnimatePresence mode="popLayout">
            {ready && (
              <motion.div key={i} className="absolute inset-0"
                initial={{ opacity: 0, z: -900, rotateY: -50, x: 120 }} animate={{ opacity: 1, z: 0, rotateY: 0, x: 0 }}
                exit={{ opacity: 0, z: 250, rotateY: 40, x: -160 }} transition={{ duration: 1.25, ease: [0.2, 0.75, 0.2, 1] }}>
                <motion.div className="relative h-full w-full" style={{ rotateY: px, rotateX: py, transformStyle: "preserve-3d" }}>
                  <button className="absolute left-1/2 top-0 z-10 h-[58%] w-full -translate-x-1/2" style={{ transform: "translateZ(50px)" }} onClick={() => open(look.top[0], look.top[1], "detail")}>
                    <img src={img(...look.top)} alt={byId[look.top[0]].name} className="h-full w-full object-contain garment-shadow" />
                  </button>
                  <button className="absolute bottom-0 left-1/2 h-[54%] w-full -translate-x-1/2" onClick={() => open(look.bottom[0], look.bottom[1], "detail")}>
                    <img src={img(...look.bottom)} alt={byId[look.bottom[0]].name} className="h-full w-full object-contain garment-shadow" />
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="order-3 flex flex-wrap justify-center gap-2 lg:flex-col lg:items-end">
          {LOOKS.map((l, k) => (
            <button key={l.name} onClick={() => { setI(k); setHold(true); }} aria-pressed={k === i}
              className={`border-b px-2 py-2 text-left transition lg:w-56 lg:text-right ${k === i ? "border-gold text-bone" : "border-white/10 text-smoke hover:text-bone"}`}>
              <span className="block font-display text-lg">{l.name}</span>
              <span className="hidden text-sm lg:block">{money(byId[l.top[0]].price + byId[l.bottom[0]].price)} for both pieces</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
