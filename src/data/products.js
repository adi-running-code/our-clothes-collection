import raw from "./catalog.json";

export const COLORS = {
  black: ["Black", "#1e1e21"], white: ["White", "#e8e6e1"], beige: ["Beige", "#c4ae8d"],
  navy: ["Navy Blue", "#222d4e"], olive: ["Olive Green", "#5c6036"], brown: ["Brown", "#684630"],
  grey: ["Grey", "#828386"], maroon: ["Maroon", "#6c1f2a"], sky: ["Sky Blue", "#86b2d4"],
};
export const SIZES = ["S", "M", "L", "XL", "XXL"];
export const CATEGORIES = [
  ["oversized-tee", "Oversized T-Shirts", "Volume on purpose."],
  ["regular-tee", "Regular Fit T-Shirts", "The one you reach for first."],
  ["boxy-tee", "Boxy Fit T-Shirts", "Short, wide and square."],
  ["henley-tee", "Henley T-Shirts", "A placket changes everything."],
  ["premium-shirt", "Premium Shirts", "Cloth with a quiet shine."],
  ["formal-shirt", "Formal Shirts", "Sharp from nine to late."],
  ["casual-shirt", "Casual Shirts", "Weekend, unbuttoned."],
  ["oversized-shirt", "Oversized Shirts", "Layer it like a jacket."],
  ["baggy-jeans", "Baggy Jeans", "Room to move."],
  ["wide-jeans", "Wide Leg Jeans", "A hem that sweeps."],
  ["straight-jeans", "Straight Fit Jeans", "Hip to hem, one line."],
  ["formal-pants", "Formal Pants", "Pressed and precise."],
  ["cargo-pants", "Cargo Pants", "Carry what you need."],
  ["trousers", "Trousers", "Tailored ease."],
  ["premium-bottomwear", "Premium Bottomwear", "Comfort, cut properly."],
].map(([id, name, line]) => ({ id, name, line }));
export const GROUPS = {
  "T-Shirts": ["oversized-tee", "regular-tee", "boxy-tee", "henley-tee"],
  Shirts: ["premium-shirt", "formal-shirt", "casual-shirt", "oversized-shirt"],
  Jeans: ["baggy-jeans", "wide-jeans", "straight-jeans"],
  "Formal Wear": ["formal-shirt", "formal-pants", "trousers"],
};
const NEW = ["drift-slub-tee", "studio-block-tee", "atrium-overshirt", "gallery-wide-denim", "transit-cargo", "riviera-oxford"];
const BEST = ["monolith-heavy-tee", "sovereign-sateen-shirt", "foundry-baggy-denim", "expedition-cargo", "boardroom-poplin", "original-straight-01"];
export const PRODUCTS = raw.map((p, i) => ({ ...p, order: i, isNew: NEW.includes(p.id), best: BEST.includes(p.id) }));
export const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
export const catName = (id) => CATEGORIES.find((c) => c.id === id)?.name;
const BASE = process.env.NEXT_PUBLIC_BASE || "";
export const img = (id, color) => {
  const key = `${id}-${color || byId[id].colors[0]}`;
  return globalThis.__IMG?.[key] || `${BASE}products/${key}.webp`; // __IMG is set by the one-file build
};
export const money = (n) => "₹" + n.toLocaleString("en-IN");
