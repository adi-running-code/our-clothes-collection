"use client";
import { useState } from "react";
import { PRODUCTS, byId } from "../data/products";
import { useShop } from "../lib/store";
import { Reveal } from "./bits";

export default function Reviews() {
  const { reviews, setReviews } = useShop();
  const [r, setR] = useState({ name: "", text: "", stars: 5, product: PRODUCTS[0].id });
  const [done, setDone] = useState(false);
  const sample = [
    { name: "Sample review", stars: 5, text: "This is where a customer's note about fit and fabric will appear.", product: "monolith-heavy-tee" },
    { name: "Sample review", stars: 4, text: "Sizing comments help the next shopper pick with confidence.", product: "foundry-baggy-denim" },
  ];
  const list = [...reviews, ...sample];
  return (
    <section className="px-5 py-24 md:px-12">
      <h2 className="section-title">Customer Reviews</h2>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {list.slice(0, 6).map((v, i) => (
            <Reveal key={i} delay={(i % 2) * 0.1}>
              <figure className={`h-full border p-6 ${v.name === "Sample review" ? "border-dashed border-white/20" : "border-gold/50"}`}>
                <p className="text-gold" aria-label={`${v.stars} out of 5 stars`}>{"★".repeat(v.stars)}<span className="text-white/20">{"★".repeat(5 - v.stars)}</span></p>
                <blockquote className="mt-3 font-display text-xl leading-snug">{v.text}</blockquote>
                <figcaption className="mt-3 text-sm text-smoke">{v.name}, on {byId[v.product].name}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); setReviews([r, ...reviews]); setR({ ...r, name: "", text: "" }); setDone(true); }}>
          <h3 className="font-display text-2xl">Write a review</h3>
          <select className="field" aria-label="Product" value={r.product} onChange={(e) => setR({ ...r, product: e.target.value })}>{PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={r.stars === n} aria-label={`${n} stars`} onClick={() => setR({ ...r, stars: n })} className={`text-3xl ${n <= r.stars ? "text-gold" : "text-white/20"}`}>★</button>)}</div>
          <input required className="field" placeholder="Your name" aria-label="Your name" value={r.name} onChange={(e) => { setR({ ...r, name: e.target.value }); setDone(false); }} />
          <textarea required rows="3" className="field" placeholder="How was the fit and fabric?" aria-label="Review" value={r.text} onChange={(e) => { setR({ ...r, text: e.target.value }); setDone(false); }} />
          <button className="btn-gold w-full">Post review</button>
          <p className="text-sm text-smoke" aria-live="polite">{done ? "Review posted." : "Reviews are saved on this device for now."}</p>
        </form>
      </div>
    </section>
  );
}
