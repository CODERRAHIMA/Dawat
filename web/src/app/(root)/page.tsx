import { Suspense } from "react";
import Hero from "@/components/home/Hero";
import WhyChooseDawat from "@/components/home/WhyChooseDawat";
import CateringCategories from "@/components/home/CateringCategories";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import HowItWorks from "@/components/home/HowItWorks";
import Testimonials from "@/components/home/Testimonials";

export const instant = false;

function TestimonialsFallback() {
  return (
    <section
      aria-label="Client testimonials"
      className="w-full border-t border-[#E9DFD1] bg-[#F5EBDD]/40 px-4 py-16 sm:px-6 lg:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto h-40 max-w-2xl animate-pulse rounded-2xl bg-[#E9DFD1]/60" />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <WhyChooseDawat />
      <CateringCategories />
      <FeaturedPackages />
      <HowItWorks />
      <Suspense fallback={<TestimonialsFallback />}>
        <Testimonials />
      </Suspense>
    </>
  );
}
