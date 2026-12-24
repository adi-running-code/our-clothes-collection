"use client";
import { useState } from "react";
import { PRODUCTS, CATEGORIES, GROUPS, COLORS, SIZES, money } from "../data/products";
import ProductCard from "./ProductCard";

export const NO_FILTERS = { cats: [], colors: [], sizes: [], max: 3000, sort: "featured", q: "", label: "" };
const SORTS = { featured: (a, b) => b.best - a.best || a.order - b.order, new: (a, b) => b.isNew - a.isNew || a.order - b.order, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, name: (a, b) => a.name.localeCompare(b.name) };
// Every size is made for every style today; give a product a `sizes` array to narrow it.
export const applyFilters = (f) => PRODUCTS.filter((p) =>
  (!f.cats.length || f.cats.includes(p.category)) && (!f.colors.length || f.colors.some((c) => p.colors.includes(c))) &&
  (!f.sizes.length || f.sizes.some((s) => (p.sizes || SIZES).includes(s))) && p.price <= f.max).sort(SORTS[f.sort]);

export default function Shop({ f, setF }) {
  const [open, setOpen] = useState(false);
  const flip = (key, v) => setF({ ...f, label: "", [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] });
  const list = applyFilters(f);
  const count = f.cats.length + f.colors.length + f.sizes.length + (f.max < 3000 ? 1 : 0);
  return (
    <section id="shop" className="scroll-mt-16 px-5 py-24 md:px-12">
      <h2 className="section-title">{f.label || "Shop everything"}</h2>
      <div className="mt-6 flex flex-wrap gap-2">
        <button className={`chip ${!f.cats.length ? "chip-on" : ""}`} onClick={() => setF({ ...f, cats: [], label: "" })}>All</button>
        {Object.entries(GROUPS).map(([g, cats]) => (
          <button key={g} className={`chip ${f.label === g ? "chip-on" : ""}`} onClick={() => setF({ ...NO_FILTERS, cats, label: g })}>{g}</button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-white/10 py-3">
        <button className="btn-line" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide filters" : `Filters${count ? ` (${count})` : ""}`}</button>
        <p className="text-smoke" aria-live="polite">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
        <label className="flex items-center gap-2 text-sm">Sort
          <select value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value })} className="field !w-auto">
            <option value="featured">Featured</option><option value="new">New arrivals</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name</option>
          </select>
        </label>
      </div>
      {open && (
        <div className="grid gap-8 border-b border-white/10 py-6 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
          <fieldset><legend className="mb-3 font-display text-lg">Category</legend><div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <button key={c.id} aria-pressed={f.cats.includes(c.id)} className={`chip ${f.cats.includes(c.id) ? "chip-on" : ""}`} onClick={() => flip("cats", c.id)}>{c.name}</button>)}</div></fieldset>
          <fieldset><legend className="mb-3 font-display text-lg">Color</legend><div className="flex flex-wrap gap-2">{Object.entries(COLORS).map(([k, [n, hex]]) => <button key={k} aria-pressed={f.colors.includes(k)} className={`chip flex items-center gap-2 ${f.colors.includes(k) ? "chip-on" : ""}`} onClick={() => flip("colors", k)}><i className="h-3 w-3 rounded-full border border-black/30" style={{ background: hex }} />{n}</button>)}</div></fieldset>
          <fieldset><legend className="mb-3 font-display text-lg">Size</legend><div className="flex gap-1">{SIZES.map((s) => <button key={s} aria-pressed={f.sizes.includes(s)} className={`size w-11 ${f.sizes.includes(s) ? "size-on" : ""}`} onClick={() => flip("sizes", s)}>{s}</button>)}</div></fieldset>
          <fieldset><legend className="mb-3 font-display text-lg">Price up to {money(f.max)}</legend><input type="range" min="800" max="3000" step="100" value={f.max} onChange={(e) => setF({ ...f, max: +e.target.value })} className="w-full accent-[#c4a46a]" aria-label="Maximum price" /></fieldset>
        </div>
      )}
      {list.length ? (
        <div className="mt-10 grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((p, i) => <ProductCard key={p.id} product={p} delay={(i % 4) * 0.07} preset={f.colors[0]} />)}
        </div>
      ) : (
        <div className="py-24 text-center"><p className="font-display text-2xl">No pieces match these filters.</p><button className="btn-gold mt-5" onClick={() => setF(NO_FILTERS)}>Clear filters</button></div>
      )}
    </section>
  );
}
