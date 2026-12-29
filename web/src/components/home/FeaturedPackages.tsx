"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, UtensilsCrossed } from "lucide-react";

import PackageCard, {
  type PackageListItem,
} from "@/components/packages/PackageCard";
import { Button } from "@/components/ui/button";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function FeaturedPackages() {
  const reduce = useReducedMotion();
  const [packages, setPackages] = useState<PackageListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFeatured() {
      try {
        const res = await fetch(`${API_URL}/packages?limit=3&sort=default`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          setPackages([]);
          return;
        }
        const json = (await res.json()) as { data?: PackageListItem[] };
        setPackages(json.data ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") setPackages([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadFeatured();
    return () => controller.abort();
  }, []);

  return (
    <section className="bg-[#F7F5EF] px-6 py-16 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduce ? 0 : 0.55, ease: "easeOut" }}
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <h2 className="font-serif text-3xl font-bold text-[#302821] sm:text-5xl">
              Featured Catering{" "}
              <span className="italic text-[#B77945]">Packages</span>
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-[#6F655B] sm:text-base">
              Handpicked menus from verified catering partners with transparent
              per-person pricing.
            </p>
          </div>

          <Button
            nativeButton={false}
            render={<Link href="/packages" />}
            variant="outline"
            className="group h-11 shrink-0 rounded-full border-[#D5C3AC] bg-transparent px-6 text-sm font-semibold text-[#302821] shadow-none hover:bg-[#F5EBDD] hover:text-[#302821]"
          >
            View All Packages
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Button>
        </motion.div>

        {/* Content */}
        <div className="mt-10">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-4"
                >
                  <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-[#EFE8DB]" />
                  <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-[#EFE8DB]" />
                  <div className="mt-2.5 h-4 w-full animate-pulse rounded bg-[#EFE8DB]" />
                  <div className="mt-1.5 h-4 w-4/5 animate-pulse rounded bg-[#EFE8DB]" />
                  <div className="mt-6 h-10 w-full animate-pulse rounded-xl bg-[#EFE8DB]" />
                </div>
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-14 text-center">
              <UtensilsCrossed
                size={32}
                className="text-[#B77945]"
                aria-hidden="true"
              />
              <h3 className="mt-4 font-serif text-xl font-bold text-[#302821]">
                No featured packages available right now
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-[#6F655B]">
                Explore our full catalog or check back soon for new menus.
              </p>
              <Button className="mt-6 h-11 rounded-xl bg-[#B77945] px-6 text-sm font-semibold text-white hover:bg-[#98663A]">
                <Link href="/packages">Browse All Packages</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, index) => (
                <PackageCard key={pkg._id} pkg={pkg} priority={index < 3} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
