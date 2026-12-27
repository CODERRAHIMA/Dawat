"use client";

import { motion, useReducedMotion } from "framer-motion";
import { fadeUpVariants, staggerVariants } from "../utils/animation";
import {
  BadgeCheck,
  Utensils,
  Wallet,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    icon: BadgeCheck,
    title: "Verified Catering Partners",
    description: "Connect with platform-approved catering businesses.",
  },
  {
    icon: Utensils,
    title: "Flexible Catering Packages",
    description: "Explore packages for different events and needs.",
  },
  {
    icon: Wallet,
    title: "Transparent Pricing",
    description: "View package prices clearly before booking.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking Management",
    description: "Book services and track your event status easily.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Online Payments",
    description: "Make payments securely through the online payment system.",
  },
];

export default function WhyChooseDawat() {
  const reduce = useReducedMotion();
  const container = staggerVariants(reduce, 0.12, "show");
  const item = fadeUpVariants(reduce, 24, 0.6, "show");

  return (
    <section className="bg-[#F7F5EF] px-5 py-14 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          variants={item}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: "some" }}
          className="mx-auto mb-10 max-w-2xl text-center sm:mb-14"
        >
          <h2 className="font-serif text-3xl font-bold text-[#26351F] sm:text-4xl lg:text-5xl">
            Why Choose <span className="italic text-[#B77945]">Dawat?</span>
          </h2>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: "some" }}
          className="grid grid-cols-2 gap-y-5 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-5 lg:gap-0"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={item}
                className="group relative flex flex-col items-center justify-start rounded-xl px-4 py-2 text-center transition-all duration-300 last:sm:col-span-2 last:md:col-span-1 lg:px-3"
              >
                {/* Icon */}
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#B77945] sm:bg-[#F5EBDD] transition-colors duration-300 group-hover:bg-[#B77945] sm:mb-6 sm:h-14 sm:w-14">
                  <Icon
                    size={24}
                    strokeWidth={1.6}
                    className="text-white sm:text-[#B77945] transition-colors duration-300 group-hover:text-white"
                  />
                </div>

                {/* Content */}
                <h3 className="mb-2.5 font-serif text-[15px] font-semibold text-[#26351F] sm:mb-3 sm:text-lg">
                  {feature.title}
                </h3>

                <p className="max-w-xs text-xs sm:text-sm leading-5 sm:leading-6 text-[#77736B]">
                  {feature.description}
                </p>

                {index !== features.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-1/2 hidden h-32 w-px -translate-y-1/2 bg-[#B77945]/30 lg:block"
                  />
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
