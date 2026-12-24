import { PRODUCTS, byId, img, money, catName, COLORS } from "../../../src/data/products";

export const generateStaticParams = () => PRODUCTS.map((p) => ({ id: p.id }));
export const dynamicParams = false;
export async function generateMetadata({ params }) {
  const p = byId[(await params).id];
  return { title: p.name, description: p.description };
}
export default async function Product({ params }) {
  const p = byId[(await params).id];
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, category: catName(p.category), offers: { "@type": "Offer", priceCurrency: "INR", price: p.price } };
  return (
    <main className="mx-auto max-w-3xl p-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <a className="underline" href="/">OUR CLOTHES COLLECTION</a>
      <h1 className="section-title mt-6">{p.name}</h1>
      <p className="mt-2 text-gold">{money(p.price)}</p>
      <p className="mt-2">{p.description}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">{p.colors.map((c) => <figure key={c}><img className="studio" src={img(p.id, c)} alt={`${p.name} in ${COLORS[c][0]}`} /><figcaption>{COLORS[c][0]}</figcaption></figure>)}</div>
    </main>
  );
}
