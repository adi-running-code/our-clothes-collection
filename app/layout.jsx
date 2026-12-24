import "@fontsource-variable/bodoni-moda/wght.css";
import "@fontsource-variable/jost/wght.css";
import "../src/styles.css";

export const metadata = {
  title: { default: "OUR CLOTHES COLLECTION", template: "%s | OUR CLOTHES COLLECTION" },
  description: "Premium tees, shirts, denim and tailored bottoms. Wear your style. Own your identity.",
};
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
