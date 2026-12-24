"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useId } from "react";
import { COLORS, img, byId } from "../data/products";

export function Picture({ id, color, className = "", eager }) {
  return (
    <div className={`relative ${className}`}>
      <AnimatePresence initial={false}>
        <motion.img key={color} src={img(id, color)} alt={`${byId[id].name} in ${COLORS[color][0]}`}
          loading={eager ? "eager" : "lazy"} decoding="async" draggable={false}
          className="absolute inset-0 h-full w-full object-contain garment-shadow"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} />
      </AnimatePresence>
    </div>
  );
}
export function Swatches({ product, color, onChange, size = 20 }) {
  const uid = useId();
  return (
    <div className="flex flex-wrap items-center gap-2.5" role="radiogroup" aria-label="Color">
      {product.colors.map((c) => (
        <button key={c} role="radio" aria-checked={c === color} aria-label={COLORS[c][0]} title={COLORS[c][0]}
          onClick={(e) => { e.stopPropagation(); onChange(c); }}
          onPointerEnter={() => { new Image().src = img(product.id, c); }}
          className="relative grid place-items-center rounded-full p-1">
          <span className="block rounded-full border border-white/30" style={{ width: size, height: size, background: COLORS[c][1] }} />
          {c === color && <motion.span layoutId={uid} className="absolute inset-0 rounded-full border border-gold shadow-[0_0_10px_#c4a46a88]" transition={{ type: "spring", stiffness: 420, damping: 30 }} />}
        </button>
      ))}
    </div>
  );
}
export function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}>{children}</motion.div>
  );
}
export const Heart = ({ on }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? "#c4a46a" : "none"} stroke={on ? "#c4a46a" : "currentColor"} strokeWidth="1.6"><path d="M12 20s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 9c0 6.1-8 11-8 11z" /></svg>
);
