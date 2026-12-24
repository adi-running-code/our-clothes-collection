"use client";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useState } from "react";
import { COLORS, SIZES, money, catName } from "../data/products";
import { useShop } from "../lib/store";
import { Picture, Swatches, Heart, Reveal } from "./bits";

export default function ProductCard({ product: p, delay = 0, preset }) {
  const { add, wish, toggleWish, open } = useShop();
  const [color, setColor] = useState(preset && p.colors.includes(preset) ? preset : p.colors[0]);
  const [seen, setSeen] = useState(preset);
  if (preset !== seen) { setSeen(preset); if (preset && p.colors.includes(preset)) setColor(preset); }
  const [size, setSize] = useState(null);
  const [nudge, setNudge] = useState(0);
  const [added, setAdded] = useState(false);
  const mx = useMotionValue(0.5), my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 200, damping: 18 });
  const addToCart = () => {
    if (!size) return setNudge((n) => n + 1);
    add(p.id, color, size); setAdded(true); setTimeout(() => setAdded(false), 1400);
  };
  return (
    <Reveal delay={delay}>
      <article className="group">
        <div style={{ perspective: 900 }}>
          <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
            onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height); }}
            onPointerLeave={() => { mx.set(0.5); my.set(0.5); }}
            className="studio relative aspect-[4/5] overflow-hidden">
            <button className="absolute inset-0 cursor-pointer" onClick={() => open(p.id, color, "detail")} aria-label={`View ${p.name}`}>
              <Picture id={p.id} color={color} className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.12]" />
            </button>
            {(p.isNew || p.best) && <span className="absolute left-3 top-3 bg-ink px-2.5 py-1 text-xs text-bone">{p.isNew ? "New" : "Best seller"}</span>}
            <button onClick={() => toggleWish(p.id)} aria-label={wish.includes(p.id) ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wish.includes(p.id)}
              className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-ink/85 text-bone"><Heart on={wish.includes(p.id)} /></button>
            <button onClick={() => open(p.id, color, "quick")} className="quick">Quick View</button>
          </motion.div>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl leading-tight">{p.name}</h3>
            <p className="mt-1 text-sm text-smoke">{catName(p.category)}</p>
          </div>
          <p className="text-lg text-gold">{money(p.price)}</p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Swatches product={p} color={color} onChange={setColor} size={16} />
          <span className="text-right text-sm text-smoke" aria-live="polite">{COLORS[color][0]}</span>
        </div>
        <motion.div key={nudge} animate={nudge ? { x: [0, -7, 7, -4, 4, 0] } : {}} className="mt-3 grid grid-cols-5 gap-1" role="radiogroup" aria-label="Size">
          {SIZES.map((s) => (
            <button key={s} role="radio" aria-checked={s === size} onClick={() => setSize(s)} className={`size ${s === size ? "size-on" : ""}`}>{s}</button>
          ))}
        </motion.div>
        <button onClick={addToCart} className="btn-line mt-2 w-full">{added ? "Added to Cart ✓" : nudge && !size ? "Choose a size first" : "Add to Cart"}</button>
      </article>
    </Reveal>
  );
}
