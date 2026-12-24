"use client";
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "framer-motion";
import { useState } from "react";
import { STORE } from "../store.config";
import { useShop } from "../lib/store";
import { Heart } from "./bits";

export function Nav() {
  const { goto, showShop, setPanel, cart, wish } = useShop();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 40));
  const links = [["Home", () => goto("home")], ["Shop", () => showShop()], ["T-Shirts", () => showShop("T-Shirts")], ["Shirts", () => showShop("Shirts")], ["Jeans", () => showShop("Jeans")], ["Formal Wear", () => showShop("Formal Wear")], ["New Arrivals", () => goto("new")], ["Contact", () => setPanel("contact")]];
  const count = cart.reduce((s, l) => s + l.qty, 0);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid || menu ? "bg-ink/95 border-b border-white/10 backdrop-blur" : "bg-transparent"}`}>
      <nav className="flex h-16 items-center justify-between gap-3 px-4 md:px-8">
        <button onClick={() => goto("home")} className="font-display text-sm leading-tight tracking-wide sm:text-base">OUR CLOTHES<br className="sm:hidden" /> COLLECTION</button>
        <ul className="hidden gap-5 text-[15px] xl:flex">{links.map(([n, fn]) => <li key={n}><button onClick={fn} className="nav-link">{n}</button></li>)}</ul>
        <div className="flex items-center">
          <button className="icon" aria-label="Search" onClick={() => setPanel("search")}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5 21 21" /></svg></button>
          <button className="icon relative" aria-label={`Wishlist, ${wish.length} items`} onClick={() => setPanel("wish")}><Heart />{wish.length > 0 && <span className="badge">{wish.length}</span>}</button>
          <button className="icon relative" aria-label={`Shopping cart, ${count} items`} onClick={() => setPanel("cart")}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2" /></svg>{count > 0 && <motion.span key={count} initial={{ scale: 1.8 }} animate={{ scale: 1 }} className="badge">{count}</motion.span>}</button>
          <button className="icon xl:!hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none"><path d={menu ? "M5 5l14 14M19 5 5 19" : "M3 7h18M3 12h18M3 17h18"} /></svg></button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.ul initial={{ height: 0 }} animate={{ height: "calc(100svh - 4rem)" }} exit={{ height: 0 }} className="overflow-y-auto bg-ink px-6 xl:hidden">
            {links.map(([n, fn], i) => <motion.li key={n} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04 }}><button className="w-full border-b border-white/10 py-4 text-left font-display text-2xl" onClick={() => { setMenu(false); setTimeout(fn, 50); }}>{n}</button></motion.li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  const { setPanel } = useShop();
  return (
    <footer className="border-t border-gold/30 bg-black px-5 pb-10 pt-20 md:px-12">
      <p className="font-display text-[clamp(2.2rem,8vw,7.5rem)] leading-[0.95]">OUR CLOTHES<br />COLLECTION</p>
      <p className="mt-6 text-lg text-gold">WEAR YOUR STYLE. OWN YOUR IDENTITY.</p>
      <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
        <li><a className="nav-link" href={STORE.instagram} target="_blank" rel="noreferrer">Instagram</a></li>
        {[["Contact Us", "contact"], ["About Us", "about"], ["Privacy Policy", "privacy"], ["Shipping Information", "shipping"], ["Return Policy", "returns"]].map(([n, k]) => <li key={k}><button className="nav-link" onClick={() => setPanel(k)}>{n}</button></li>)}
      </ul>
      <p className="mt-10 text-sm text-smoke">© {new Date().getFullYear()} {STORE.name}. Product images are studio renders.</p>
    </footer>
  );
}
