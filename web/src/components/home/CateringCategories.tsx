"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Cake,
  Flame,
  HeartHandshake,
  Users,
} from "lucide-react";

const categories = [
  {
    value: "Wedding",
    title: "Wedding",
    description: "Grand banquets and shahi feasts for your special day.",
    image: "/categories/wedding.jpg",
    icon: HeartHandshake,
  },
  {
    value: "Corporate Event",
    title: "Corporate Event",
    description: "Polished service for meetings, seminars, and office lunches.",
    image: "/categories/corporate.jpg",
    icon: Briefcase,
  },
  {
    value: "Birthday Party",
    title: "Birthday Party",
    description: "Fun, crowd-pleasing menus for kids and milestone parties.",
    image: "/categories/birthday.jpg",
    icon: Cake,
  },
  {
    value: "Outdoor Event",
    title: "Outdoor Event",
    description: "Garden setups and live BBQ spreads under the open sky.",
    image: "/categories/outdoor.jpg",
    icon: Flame,
  },
  {
    value: "Family Gathering",
    title: "Family Gathering",
    description: "Warm homestyle dishes for reunions and intimate dinners.",
    image: "/categories/family.jpg",
    icon: Users,
  },
] as const;

export default function PopularCategories() {
  const reduce = useReducedMotion();

  return (
    <section className="bg-[#EFE8DB] py-16">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduce ? 0 : 0.55, ease: "easeOut" }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <h2 className="mt-2.5 font-serif text-3xl font-bold text-[#302821] sm:text-5xl">
            Popular <span className="italic text-[#B77945]">Categories</span>
          </h2>
        </motion.div>

        {/* 5 Category Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {categories.map(
            ({ value, title, description, image, icon: Icon }, index) => (
              <motion.div
                key={value}
                initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: reduce ? 0 : 0.55,
                  delay: reduce ? 0 : index * 0.08,
                  ease: "easeOut",
                }}
                className="h-full"
              >
                <Link
                  href={`/packages?category=${encodeURIComponent(value)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] text-center shadow-[0_8px_28px_rgba(48,40,33,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D5C3AC] hover:shadow-[0_14px_34px_rgba(48,40,33,0.08)]"
                >
                  {/* Image */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F5EBDD]">
                    <Image
                      src={image}
                      alt={title}
                      fill
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Overlapping Icon */}
                  <div className="relative z-10 mx-auto -mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#FFFCF7] bg-[#B77945] text-white shadow-sm transition-colors duration-300 group-hover:bg-[#98663A]">
                    <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col px-4 pb-6 pt-3">
                    <h3 className="font-serif text-[17px] font-bold text-[#302821]">
                      {title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-5 text-[#6F655B]">
                      {description}
                    </p>

                    <span className="mt-auto inline-flex items-center justify-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-wider text-[#B77945] transition-colors group-hover:text-[#302821]">
                      Explore
                      <ArrowRight
                        size={13}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
