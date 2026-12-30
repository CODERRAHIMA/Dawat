"use client";

import { useEffect, useState } from "react";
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
  Utensils,
  type LucideIcon,
} from "lucide-react";

interface CategoryItem {
  _id: string;
  name: string;
  description: string;
  image: string;
  icon?: string;
}

const iconMap: Record<string, LucideIcon> = {
  "heart-handshake": HeartHandshake,
  briefcase: Briefcase,
  cake: Cake,
  flame: Flame,
  users: Users,
  utensils: Utensils,
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export default function PopularCategories() {
  const reduce = useReducedMotion();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_BASE}/categories`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to fetch categories");

        const json = await res.json();
        const list: CategoryItem[] = Array.isArray(json?.data) ? json.data : [];

        if (active) {
          setCategories(list.slice(0, 5));
        }
      } catch {
        if (active) {
          setCategories([]);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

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

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]"
              >
                <div className="aspect-[16/9] w-full bg-[#E9DFD1]" />
                <div className="mx-auto -mt-6 h-12 w-12 rounded-full border-4 border-[#FFFCF7] bg-[#D5C3AC]" />
                <div className="flex flex-1 flex-col items-center px-4 pb-6 pt-4">
                  <div className="h-4 w-28 rounded bg-[#E9DFD1]" />
                  <div className="mt-3 h-3 w-full rounded bg-[#EFE8DB]" />
                  <div className="mt-1.5 h-3 w-4/5 rounded bg-[#EFE8DB]" />
                  <div className="mt-6 h-3 w-16 rounded bg-[#E9DFD1]" />
                </div>
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-center text-sm text-[#6F655B]">
            No categories available right now.
          </p>
        ) : (
          /* First 5 Category Cards */
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {categories.map(
              ({ _id, name, description, image, icon }, index) => {
                const Icon = (icon && iconMap[icon]) || Utensils;

                return (
                  <motion.div
                    key={_id}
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
                      href={`/packages?category=${encodeURIComponent(name)}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] text-center shadow-[0_8px_28px_rgba(48,40,33,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D5C3AC] hover:shadow-[0_14px_34px_rgba(48,40,33,0.08)]"
                    >
                      {/* Image */}
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F5EBDD]">
                        <Image
                          src={image}
                          alt={name}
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
                          {name}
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
                );
              },
            )}
          </div>
        )}
      </div>
    </section>
  );
}
