"use client";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useState } from "react";
import { Ctx, useSaved } from "./lib/store";
import { PRODUCTS, CATEGORIES, GROUPS, byId } from "./data/products";
import Intro from "./components/Intro";
import Hero from "./components/Hero";
import ProductCard from "./components/ProductCard";
import Shop, { NO_FILTERS } from "./components/Shop";
import Reviews from "./components/Reviews";
import { Nav, Footer } from "./components/Chrome";
import { CategoryIndex, Featured, Runway, Spotlight } from "./components/Showcase";
import { ProductView, Cart, Wishlist, Search, Info } from "./components/Overlays";

function Row({ id, title, items }) {
  return (
    <section id={id} className="scroll-mt-16 px-5 py-24 md:px-12">
      <h2 className="section-title">{title}</h2>
      <div className="rail mt-10">{items.map((p, i) => <div key={p.id} className="rail-item"><ProductCard product={p} delay={i * 0.08} /></div>)}</div>
    </section>
  );
}
function Category({ c, i }) {
  const items = PRODUCTS.filter((p) => p.category === c.id);
  return (
    <section id={"cat-" + c.id} className={`scroll-mt-16 px-5 py-20 md:px-12 ${i % 2 ? "bg-coal" : ""}`}>
      <div className={`grid gap-8 lg:grid-cols-[1fr_2fr] ${i % 2 ? "lg:[&>header]:order-2 lg:grid-cols-[2fr_1fr]" : ""}`}>
        <header className="lg:sticky lg:top-28 lg:self-start">
          <motion.h2 className="section-title" initial={{ opacity: 0, x: i % 2 ? 60 : -60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.9 }}>{c.name}</motion.h2>
          <p className="mt-3 text-lg text-smoke">{c.line}</p>
        </header>
        <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2">{items.map((p, k) => <ProductCard key={p.id} product={p} delay={k * 0.12} />)}</div>
      </div>
    </section>
  );
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [cart, setCart] = useSaved("occ-cart", []);
  const [wish, setWish] = useSaved("occ-wish", []);
  const [reviews, setReviews] = useSaved("occ-reviews", []);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [view, setView] = useState(null);
  const [panel, setPanel] = useState(null);
  const goto = useCallback((id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), []);
  const shop = {
    goto, setPanel, reviews, setReviews,
    cart: cart.filter((l) => byId[l.id]), wish: wish.filter((id) => byId[id]),
    add: (id, color, size, qty = 1) => setCart((c) => {
      const i = c.findIndex((l) => l.id === id && l.color === color && l.size === size);
      return i < 0 ? [...c, { id, color, size, qty }] : c.map((l, k) => (k === i ? { ...l, qty: Math.min(10, l.qty + qty) } : l));
    }),
    setQty: (i, q) => setCart((c) => (q < 1 ? c.filter((_, k) => k !== i) : c.map((l, k) => (k === i ? { ...l, qty: Math.min(10, q) } : l)))),
    toggleWish: (id) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
    open: (id, color, mode) => { setPanel(null); setView({ id, color, mode, key: Date.now() }); },
    showShop: (label) => { setFilters(label ? { ...NO_FILTERS, cats: GROUPS[label], label } : NO_FILTERS); setTimeout(() => goto("shop"), 60); },
  };
  return (
    <MotionConfig reducedMotion="user">
      <Ctx.Provider value={shop}>
        <AnimatePresence>{!entered && <Intro key="intro" onDone={() => { window.scrollTo(0, 0); setEntered(true); }} />}</AnimatePresence>
        <div inert={!entered} className={entered ? "overflow-x-clip" : "h-[100svh] overflow-hidden"}>
          <Nav />
          <main>
            <Hero ready={entered} />
            <CategoryIndex />
            <Row id="new" title="New Arrivals" items={PRODUCTS.filter((p) => p.isNew)} />
            <Spotlight id="atrium-overshirt" title="ATRIUM" line="The overshirt, centre stage." />
            <Featured />
            <Runway />
            <Row id="best" title="Best Sellers" items={PRODUCTS.filter((p) => p.best)} />
            {CATEGORIES.map((c, i) => (
              <div key={c.id}>
                <Category c={c} i={i} />
                {i === 7 && <Spotlight id="foundry-baggy-denim" title="DENIM" line="Cut wide, built to stack." />}
              </div>
            ))}
            <Shop f={filters} setF={setFilters} />
            <Reviews />
          </main>
          <Footer />
        </div>
        <AnimatePresence>
          {view && <ProductView key={view.key} view={view} onClose={() => setView(null)} />}
          {panel === "cart" && <Cart key="cart" onClose={() => setPanel(null)} />}
          {panel === "wish" && <Wishlist key="wish" onClose={() => setPanel(null)} />}
          {panel === "search" && <Search key="search" onClose={() => setPanel(null)} />}
          {["contact", "about", "privacy", "shipping", "returns", "size"].includes(panel) && <Info key={panel} which={panel} onClose={() => setPanel(null)} />}
        </AnimatePresence>
      </Ctx.Provider>
    </MotionConfig>
  );
}
