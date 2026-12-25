import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[750px] items-center overflow-hidden md:min-h-[700px]">
      {/* Background Image */}
      <Image
        src="/bannar.png"
        alt="Elegant catering and event dining"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20 lg:px-10 mt-12 lg:mt-22">
        <div className="max-w-3xl">
          {/* Small Heading */}
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-10 bg-[#B77945]" />
            <p className="font-sans text-[10px] sm:text-xs font-medium uppercase tracking-[0.3em] text-[#E5C49A]">
              Welcome to Dawat
            </p>
          </div>

          {/* Main Heading */}
          <h1 className="font-serif text-4xl font-bold leading-tight text-[#F7F5EF] sm:text-5xl md:text-6xl">
            Every Celebration Deserves a{" "}
            <span className="italic text-[#D9B17B]">Perfect Feast.</span>
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-2xl text-[11px] leading-5 text-white/85 sm:text-lg sm:leading-8">
            From intimate family gatherings to grand celebrations, Dawat brings
            exceptional food and thoughtful catering services to your special
            moments. You celebrate, we take care of the feast.
          </p>

          {/* Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-5">
            {/* Primary Button */}
            <Link
              href="/packages"
              className="group inline-flex items-center gap-3 rounded-full bg-[#B77945] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#B77945]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#98663A] hover:shadow-lg"
            >
              Explore Packages
              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            {/* Secondary Button */}
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full border border-white/70 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-[#26351F]"
            >
              Plan Your Event
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
