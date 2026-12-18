import { About } from "@/components/landing/About";
import { BillyCrew } from "@/components/landing/BillyCrew";
import { Comfort } from "@/components/landing/Comfort";
import { ContactFooter } from "@/components/landing/ContactFooter";
import { Crew } from "@/components/landing/Crew";
import { Hero } from "@/components/landing/Hero";
import { ProductShowcase } from "@/components/landing/ProductShowcase";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <BillyCrew />
      <About />
      <Crew />
      <Comfort />
      <ProductShowcase />
      <ContactFooter />
    </main>
  );
}
