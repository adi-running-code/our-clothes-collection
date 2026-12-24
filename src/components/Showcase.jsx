"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { PRODUCTS, CATEGORIES, img, byId, money, catName } from "../data/products";
import { useShop } from "../lib/store";
import { Reveal, Swatches, Picture } from "./bits";

// Scroll-pinned stage: a featured piece travels into the centre of the screen.
export function Spotlight({ id, title, line }) {
  const ref = useRef(null);
  const { open } = useShop();
  const p = byId[id];
  const [color, setColor] = useState(p.colors[0]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.35, 1]);
  const rotateY = useTransform(scrollYProgress, [0, 0.5], [-75, 0]);
  const x = useTransform(scrollYProgress, [0, 0.5], ["45vw", "0vw"]);
  const big = useTransform(scrollYProgress, [0, 1], ["25%", "-45%"]);
  const info = useTransform(scrollYProgress, [0.4, 0.6], [0, 1]);
  return (
    <section ref={ref} className="relative h-[230vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden spot-section">
        <motion.p style={{ x: big }} aria-hidden className="absolute top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[24vw] text-white/[0.05]">{title} {title}</motion.p>
        <div className="absolute inset-x-0 top-16 bottom-44" style={{ perspective: 1200 }}>
          <motion.button style={{ scale, rotateY, x }} className="h-full w-full" onClick={() => open(id, color, "detail")}>
            <Picture id={id} color={color} className="h-full w-full" />
          </motion.button>
        </div>
        <motion.div style={{ opacity: info }} className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-3 px-4 text-center">
          <h2 className="font-display text-3xl md:text-4xl">{p.name}</h2>
          <p className="text-smoke">{line} <span className="ml-2 text-gold">{money(p.price)}</span></p>
          <Swatches product={p} color={color} onChange={setColor} />
          <button className="btn-line" onClick={() => open(id, color, "detail")}>View the piece</button>
        </motion.div>
      </div>
    </section>
  );
}

// Vertical scroll drives a horizontal lookbook on every screen size.
export function Runway() {
  const ref = useRef(null), track = useRef(null);
  const [dist, setDist] = useState(0);
  const { open } = useShop();
  useLayoutEffect(() => {
    const m = () => setDist(Math.max(0, track.current.scrollWidth - document.documentElement.clientWidth));
    m(); window.addEventListener("resize", m);
    return () => window.removeEventListener("resize", m);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const list = ["monolith-heavy-tee","riviera-oxford","boulevard-wide-leg","plinth-boxy-tee","boardroom-poplin","expedition-cargo","loft-stripe-shirt","archive-straight","metro-trouser","signature-knit-jogger"];
  const tone = ["#2a2422", "#d9d4ca", "#232830", "#cfc6b6", "#1c1c1f"];
  return (
    <section ref={ref} style={{ height: `calc(100svh + ${dist}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <h2 className="section-title px-5 md:px-12">The Runway</h2>
        <motion.div ref={track} style={{ x }} className="mt-8 flex w-max gap-5 px-5 md:px-12">
          {list.map((id, k) => {
            const c = byId[id].colors[k % 3];
            return (
              <button key={id} onClick={() => open(id, c, "detail")} className={`group relative shrink-0 ${k % 2 ? "mt-10 h-[54svh]" : "h-[60svh]"} w-[68vw] max-w-[400px] overflow-hidden`} style={{ background: tone[k % 5] }}>
                <img src={img(id, c)} alt={byId[id].name} loading="lazy" className="h-full w-full object-contain p-4 garment-shadow transition duration-700 group-hover:scale-110" />
                <span className="absolute inset-x-0 bottom-0 bg-ink/85 px-4 py-3 text-left"><b className="block font-display text-lg font-normal">{byId[id].name}</b><span className="text-sm text-smoke">{catName(byId[id].category)}</span></span>
              </button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

export function CategoryIndex() {
  const { goto } = useShop();
  return (
    <section id="collections" className="scroll-mt-16 px-5 py-24 md:px-12">
      <h2 className="section-title">Fifteen collections</h2>
      <ul className="mt-10 grid gap-x-10 md:grid-cols-2 xl:grid-cols-3">
        {CATEGORIES.map((c, k) => {
          const p = PRODUCTS.find((x) => x.category === c.id);
          return (
            <li key={c.id}>
              <Reveal delay={(k % 3) * 0.08}>
                <button onClick={() => goto("cat-" + c.id)} className="group flex w-full items-center gap-5 border-b border-white/10 py-3 text-left">
                  <span className="studio h-24 w-20 shrink-0 overflow-hidden"><img src={img(p.id)} alt="" loading="lazy" className="h-full w-full object-contain transition duration-500 group-hover:scale-125 group-hover:-rotate-6" /></span>
                  <span className="font-display text-2xl transition group-hover:translate-x-2 group-hover:text-gold">{c.name}</span>
                </button>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Featured() {
  const { showShop } = useShop();
  const items = [
    ["The Tailored Edit", "Formal Wear", "boardroom-poplin", "sky"],
    ["The Denim Room", "Jeans", "boulevard-wide-leg", "sky"],
    ["The Weight of Cotton", "T-Shirts", "monolith-heavy-tee", "olive"],
  ];
  return (
    <section className="px-5 py-24 md:px-12">
      <h2 className="section-title">Featured Collections</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-[1.4fr_1fr] md:grid-rows-2">
        {items.map(([t, g, id, c], k) => (
          <Reveal key={t} delay={k * 0.1} className={k === 0 ? "md:row-span-2" : ""}>
            <button onClick={() => showShop(g)} className={`group relative block w-full overflow-hidden feature f${k} ${k === 0 ? "h-[70svh] md:h-full md:min-h-[640px]" : "h-80"}`}>
              <img src={img(id, c)} alt="" loading="lazy" className={`absolute object-contain garment-shadow transition duration-700 group-hover:scale-110 group-hover:-rotate-3 ${k ? "right-2 top-2 h-[96%] w-3/5" : "inset-0 h-full w-full p-8 pb-24"}`} />
              <span className="absolute bottom-6 left-6 text-left"><b className="block max-w-[11ch] font-display text-3xl font-normal md:text-4xl">{t}</b><span className="mt-2 inline-block border-b border-current pb-0.5 text-sm">Shop {g}</span></span>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
