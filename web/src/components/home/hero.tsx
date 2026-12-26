"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { fadeUpVariants, staggerVariants } from "../utils/animation";
import { ArrowRight } from "lucide-react";

const Hero = () => {
  const reduce = useReducedMotion();
  const container = staggerVariants(reduce, 0.12, "show");
  const item = fadeUpVariants(reduce, 24, 0.6, "show");

  return (
    <section className="relative flex min-h-[780px] items-center overflow-hidden md:min-h-[740px]">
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
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20 lg:px-10 mt-12 lg:mt-22">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="max-w-3xl"
        >
          {/* Small Heading */}
          <motion.div variants={item} className="mb-6 flex items-center gap-3">
            <span className="h-px w-10 bg-[#B77945]" />
            <p className="font-sans text-[10px] sm:text-xs font-medium uppercase tracking-[0.3em] text-[#E5C49A]">
              Welcome to Dawat
            </p>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            variants={item}
            className="font-serif text-4xl font-bold leading-tight text-[#F7F5EF] sm:text-5xl md:text-6xl"
          >
            Every Celebration Deserves a{" "}
            <span className="italic text-[#D9B17B]">Perfect Feast.</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={item}
            className="mt-6 max-w-2xl text-[11px] leading-5 text-white/85 sm:text-lg sm:leading-8"
          >
            Discover trusted catering partners, explore diverse food packages, and find the perfect match for your special occasion. Everything you need to plan your event, all in one place.
          </motion.p>

          {/* Buttons */}
          <motion.div
            variants={item}
            className="mt-9 flex flex-wrap items-center gap-5"
          >
            {/* Primary Button */}
            <Link
              href="/packages"
              className="group inline-flex items-center gap-3 rounded-full bg-[#B77945] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#B77945]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#98663A] hover:shadow-lg"
            >
              Explore Catering Services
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
              Become a Catering Partner
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
