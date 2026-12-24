"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PRODUCTS, COLORS, SIZES, byId, img, money, catName } from "../data/products";
import { STORE } from "../store.config";
import { useShop } from "../lib/store";
import { Picture, Swatches, Heart } from "./bits";

export function Shell({ onClose, label, className = "", children, side }) {
  const ref = useRef(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const prev = document.activeElement;
    const key = (e) => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab") return;
      const els = [...ref.current.querySelectorAll("button,a[href],input,select,textarea")].filter((x) => !x.disabled);
      const a = els[0], z = els[els.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z?.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a?.focus(); }
    };
    document.addEventListener("keydown", key); document.body.style.overflow = "hidden"; ref.current.focus();
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; prev?.focus?.({ preventScroll: true }); };
  }, []);
  return (
    <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/75" onClick={onClose} />
      <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={`absolute overflow-y-auto bg-coal outline-none ${className}`}
        initial={side ? { x: "100%" } : { y: 60, scale: 0.97 }} animate={side ? { x: 0 } : { y: 0, scale: 1 }} exit={side ? { x: "100%" } : { y: 40 }} transition={{ type: "spring", stiffness: 260, damping: 30 }}>
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-ink text-2xl text-bone">×</button>
        {children}
      </motion.div>
    </motion.div>
  );
}

export function ProductView({ view, onClose }) {
  const { add, wish, toggleWish, open, reviews, setPanel } = useShop();
  const p = byId[view.id], full = view.mode === "detail";
  const [color, setColor] = useState(view.color || p.colors[0]);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const [zoom, setZoom] = useState(null);
  const related = PRODUCTS.filter((x) => x.id !== p.id && (x.category === p.category || x.fabric === p.fabric)).slice(0, 4);
  const mine = reviews.filter((r) => r.product === p.id);
  return (
    <Shell onClose={onClose} label={p.name} className={full ? "inset-0" : "inset-x-3 top-[5svh] mx-auto max-h-[90svh] max-w-4xl md:inset-x-10"}>
      <div className={`grid md:grid-cols-2 ${full ? "md:min-h-[100svh]" : ""}`}>
        <div className={`studio relative overflow-hidden ${full ? "h-[62svh] md:sticky md:top-0 md:h-[100svh]" : "h-[46svh] md:h-auto md:min-h-[560px]"} cursor-zoom-in`}
          onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}
          onPointerLeave={() => setZoom(null)}>
          <div className="absolute inset-0 transition-transform duration-300" style={{ transform: zoom ? "scale(1.9)" : "none", transformOrigin: zoom || "50% 50%" }}>
            <Picture id={p.id} color={color} className="h-full w-full" eager />
          </div>
        </div>
        <div className="flex flex-col justify-center gap-5 p-6 md:p-12">
          <div><h2 className="pr-10 font-display text-3xl md:text-5xl">{p.name}</h2><p className="mt-2 text-smoke">{catName(p.category)}</p></div>
          <p className="text-2xl text-gold">{money(p.price)}</p>
          <p className="max-w-[55ch] text-bone/80">{p.description}</p>
          <div><p className="mb-2 text-sm">Color: <span className="text-gold">{COLORS[color][0]}</span></p><Swatches product={p} color={color} onChange={setColor} size={26} /></div>
          <div>
            <div className="mb-2 flex justify-between text-sm"><span>Size</span>{full && <button className="underline" onClick={() => setPanel("size")}>Size guide</button>}</div>
            <div className="flex gap-1">{SIZES.map((s) => <button key={s} aria-pressed={s === size} className={`size h-11 w-12 ${s === size ? "size-on" : ""}`} onClick={() => { setSize(s); setMsg(""); }}>{s}</button>)}</div>
          </div>
          <div className="flex flex-wrap items-stretch gap-2">
            <div className="flex items-center border border-white/20"><button className="px-3" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span className="w-6 text-center">{qty}</span><button className="px-3" aria-label="Increase quantity" onClick={() => setQty(Math.min(10, qty + 1))}>+</button></div>
            <button className="btn-gold flex-1" onClick={() => { if (!size) return setMsg("Choose a size first."); add(p.id, color, size, qty); setMsg("Added to Cart ✓"); }}>Add to Cart</button>
            <button className="btn-line !px-4" aria-label="Wishlist" aria-pressed={wish.includes(p.id)} onClick={() => toggleWish(p.id)}><Heart on={wish.includes(p.id)} /></button>
          </div>
          <p className="h-5 text-sm text-gold" aria-live="polite">{msg}</p>
          {!full && <button className="self-start underline" onClick={() => open(p.id, color, "detail")}>View full details</button>}
          {full && (
            <>
              <div className="border-t border-white/10 pt-5"><h3 className="font-display text-xl">Reviews</h3>
                {mine.length ? mine.map((r, i) => <p key={i} className="mt-3 text-bone/80"><span className="text-gold">{"★".repeat(r.stars)}</span> {r.text} <span className="text-smoke">({r.name})</span></p>) : <p className="mt-2 text-smoke">No reviews for this piece yet. Add one in the Reviews section.</p>}</div>
              <div className="border-t border-white/10 pt-5"><h3 className="font-display text-xl">You may also like</h3>
                <div className="mt-3 grid grid-cols-4 gap-2">{related.map((r) => <button key={r.id} className="studio aspect-[4/5]" title={r.name} onClick={() => open(r.id, r.colors[0], "detail")}><img src={img(r.id)} alt={r.name} className="h-full w-full object-contain" /></button>)}</div></div>
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}

export function Cart({ onClose }) {
  const { cart, setQty, setPanel } = useShop();
  const [step, setStep] = useState("cart");
  const [who, setWho] = useState({ name: "", phone: "", address: "" });
  const [copied, setCopied] = useState("");
  const total = cart.reduce((s, l) => s + byId[l.id].price * l.qty, 0);
  const summary = `${STORE.name} order\n${cart.map((l) => `${l.qty} × ${byId[l.id].name}, ${COLORS[l.color][0]}, ${l.size}: ${money(byId[l.id].price * l.qty)}`).join("\n")}\nTotal: ${money(total)}\n\n${who.name}\n${who.phone}\n${who.address}`;
  const copy = () => navigator.clipboard?.writeText(summary).then(() => setCopied("Order copied."), () => setCopied("Select the text above and copy it."));
  return (
    <Shell side onClose={onClose} label="Shopping cart" className="inset-y-0 right-0 w-full max-w-md p-6">
      <h2 className="font-display text-3xl">{step === "cart" ? "Your cart" : step === "form" ? "Delivery details" : "Your order"}</h2>
      {!cart.length ? <div className="mt-10"><p className="text-smoke">Your cart is empty.</p><button className="btn-gold mt-4" onClick={() => { onClose(); setPanel(null); }}>Keep browsing</button></div> : step === "cart" ? (
        <>
          <ul className="mt-6 space-y-4">{cart.map((l, i) => (
            <li key={l.id + l.color + l.size} className="flex gap-4 border-b border-white/10 pb-4">
              <img src={img(l.id, l.color)} alt="" className="studio h-24 w-20 object-contain" />
              <div className="flex-1"><p className="font-display text-lg leading-tight">{byId[l.id].name}</p><p className="text-sm text-smoke">{COLORS[l.color][0]}, size {l.size}</p>
                <div className="mt-2 flex items-center gap-3"><button className="size w-8" aria-label="Decrease quantity" onClick={() => setQty(i, l.qty - 1)}>−</button><span>{l.qty}</span><button className="size w-8" aria-label="Increase quantity" onClick={() => setQty(i, l.qty + 1)}>+</button><button className="ml-auto text-sm underline" onClick={() => setQty(i, 0)}>Remove</button></div></div>
              <p className="text-gold">{money(byId[l.id].price * l.qty)}</p>
            </li>))}</ul>
          <p className="mt-6 flex justify-between text-xl"><span>Subtotal</span><span className="text-gold">{money(total)}</span></p>
          <button className="btn-gold mt-4 w-full" onClick={() => setStep("form")}>Checkout</button>
        </>
      ) : step === "form" ? (
        <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); setStep("done"); }}>
          <input required className="field" placeholder="Full name" aria-label="Full name" value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} />
          <input required type="tel" className="field" placeholder="Phone number" aria-label="Phone number" value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} />
          <textarea required rows="4" className="field" placeholder="Delivery address with PIN code" aria-label="Delivery address" value={who.address} onChange={(e) => setWho({ ...who, address: e.target.value })} />
          <button className="btn-gold w-full">Review order</button>
          <button type="button" className="underline" onClick={() => setStep("cart")}>Back to cart</button>
        </form>
      ) : (
        <div className="mt-6">
          <pre className="whitespace-pre-wrap border border-white/15 p-4 font-sans text-sm">{summary}</pre>
          <p className="mt-3 text-sm text-smoke">Online payment is not set up yet, so nothing has been sent or charged. Send this order to the store to confirm it.</p>
          {STORE.whatsapp && <a className="btn-gold mt-4 block text-center" target="_blank" rel="noreferrer" href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(summary)}`}>Send on WhatsApp</a>}
          <button className="btn-line mt-3 w-full" onClick={copy}>Copy order</button>
          <p className="mt-2 text-sm text-gold" aria-live="polite">{copied}</p>
          <button className="underline" onClick={() => setStep("form")}>Edit details</button>
        </div>
      )}
    </Shell>
  );
}

export function Wishlist({ onClose }) {
  const { wish, toggleWish, open } = useShop();
  return (
    <Shell side onClose={onClose} label="Wishlist" className="inset-y-0 right-0 w-full max-w-md p-6">
      <h2 className="font-display text-3xl">Wishlist</h2>
      {!wish.length && <p className="mt-8 text-smoke">Tap the heart on any piece to keep it here.</p>}
      <ul className="mt-6 space-y-4">{wish.map((id) => (
        <li key={id} className="flex items-center gap-4 border-b border-white/10 pb-4">
          <img src={img(id)} alt="" className="studio h-24 w-20 object-contain" />
          <div className="flex-1"><p className="font-display text-lg">{byId[id].name}</p><p className="text-gold">{money(byId[id].price)}</p>
            <button className="mr-4 text-sm underline" onClick={() => open(id, byId[id].colors[0], "quick")}>Choose size</button><button className="text-sm underline" onClick={() => toggleWish(id)}>Remove</button></div>
        </li>))}</ul>
    </Shell>
  );
}

export function Search({ onClose }) {
  const { open } = useShop();
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(() => ref.current.focus(), []);
  const words = q.toLowerCase().trim().split(/\s+/);
  const hits = !q.trim() ? PRODUCTS.filter((p) => p.best) : PRODUCTS.filter((p) => { const hay = `${p.name} ${catName(p.category)} ${p.colors.map((c) => COLORS[c][0])} ${p.fabric}`.toLowerCase(); return words.every((w) => hay.includes(w)); });
  return (
    <Shell onClose={onClose} label="Search" className="inset-x-0 top-0 max-h-[92svh] p-6 md:px-12">
      <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shirts, denim, olive…" aria-label="Search products" className="mr-12 w-[calc(100%-3rem)] border-b border-gold bg-transparent pb-2 font-display text-3xl outline-none" />
      <p className="mt-4 text-sm text-smoke" aria-live="polite">{q.trim() ? `${hits.length} found` : "Best sellers"}</p>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{hits.map((p) => {
        const c = p.colors.find((c) => words.some((w) => w && COLORS[c][0].toLowerCase().startsWith(w))) || p.colors[0];
        return <button key={p.id} onClick={() => { onClose(); open(p.id, c, "detail"); }} className="text-left"><img src={img(p.id, c)} alt="" className="studio aspect-[4/5] w-full object-contain" /><span className="mt-2 block font-display leading-tight">{p.name}</span><span className="text-sm text-gold">{money(p.price)}</span></button>;
      })}</div>
      {!hits.length && <p className="py-10">Nothing matches “{q}”. Try a color or a fit, like “navy” or “cargo”.</p>}
    </Shell>
  );
}

const INFO = {
  about: ["About Us", ["OUR CLOTHES COLLECTION makes everyday menswear with an eye for fit: tees, shirts, denim and tailored bottoms.", "Wear your style. Own your identity."]],
  privacy: ["Privacy Policy", ["Your cart, wishlist and reviews are stored only in this browser. This website does not send them to a server or take payment details.", "Details you type at checkout are used to write your order summary. They reach us only if you send that summary yourself."], true],
  shipping: ["Shipping Information", ["Orders are packed within 2 business days of confirmation.", "Delivery within India usually takes 4 to 8 business days. Shipping charges are confirmed with your order."], true],
  returns: ["Return Policy", ["Unworn pieces with tags can be returned or exchanged within 7 days of delivery.", "Contact us with your order details to arrange it."], true],
  size: ["Size guide", ["Body chest in inches: S 36–38, M 38–40, L 40–42, XL 42–44, XXL 44–46.", "Body waist in inches: S 28–30, M 30–32, L 32–34, XL 34–36, XXL 36–38."], true],
};
export function Info({ which, onClose }) {
  const [msg, setMsg] = useState({ name: "", text: "" });
  const [note, setNote] = useState("");
  const contact = which === "contact";
  const [title, body, draft] = contact ? ["Contact Us", []] : INFO[which];
  const full = `Hello, I'm ${msg.name}.\n${msg.text}`;
  return (
    <Shell onClose={onClose} label={title} className="inset-x-3 top-[10svh] mx-auto max-h-[80svh] max-w-lg p-8">
      <h2 className="pr-10 font-display text-3xl">{title}</h2>
      {body.map((t) => <p key={t} className="mt-4 text-bone/85">{t}</p>)}
      {draft && <p className="mt-6 border-l-2 border-gold pl-3 text-sm text-smoke">Draft wording. The store owner should confirm it before launch.</p>}
      {contact && (
        <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); navigator.clipboard?.writeText(full).then(() => setNote("Message copied. Paste it to us on Instagram."), () => setNote("Copy your message and send it to us on Instagram.")); }}>
          <input required className="field" placeholder="Your name" aria-label="Your name" value={msg.name} onChange={(e) => setMsg({ ...msg, name: e.target.value })} />
          <textarea required rows="4" className="field" placeholder="How can we help?" aria-label="Message" value={msg.text} onChange={(e) => setMsg({ ...msg, text: e.target.value })} />
          <button className="btn-gold w-full">Copy message</button>
          <p className="text-sm text-gold" aria-live="polite">{note}</p>
          {STORE.whatsapp && <a className="btn-line block text-center" target="_blank" rel="noreferrer" href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(full)}`}>Send on WhatsApp</a>}
          {STORE.email && <p>Email: <a className="underline" href={`mailto:${STORE.email}`}>{STORE.email}</a></p>}
          <a className="block underline" href={STORE.instagram} target="_blank" rel="noreferrer">Open Instagram</a>
        </form>
      )}
    </Shell>
  );
}
