import Hero from "@/components/home/Hero";
import WhyChooseDawat from "@/components/home/WhyChooseDawat";
import CateringCategories from "@/components/home/CateringCategories";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import HowItWorks from "@/components/home/HowItWorks";
import Testimonials from "@/components/home/Testimonials";

export default function Home() {
  return (
    <>
      <Hero />
      <WhyChooseDawat />
      <CateringCategories />
      <FeaturedPackages />
      <HowItWorks />
      <Testimonials />
    </>
  );
}
