import type { Metadata, Viewport } from "next";
import { Archivo, Bebas_Neue, Jost } from "next/font/google";

import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartProvider } from "@/components/cart/CartProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { MenuPill } from "@/components/nav/MenuPill";

import "./globals.css";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas", display: "swap" });
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Billy Crew — Born to Stand Apart",
    template: "%s · Billy Crew",
  },
  description:
    "Billy Crew makes everyday essentials in Egyptian cotton: clean design, considered details and a fit that moves with you.",
  openGraph: {
    title: "Billy Crew — Born to Stand Apart",
    description: "Fashion that moves with you.",
    images: ["/images/hero-bg.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jost.variable} ${bebas.variable} ${archivo.variable}`}>
      <body>
        <MotionProvider>
          <CartProvider>
            <SmoothScroll />
            <div className="page">{children}</div>
            {/* Fixed UI lives outside .page: its container query would trap position: fixed. */}
            <MenuPill />
            <CartDrawer />
          </CartProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
