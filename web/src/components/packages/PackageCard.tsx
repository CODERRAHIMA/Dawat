"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ImageOff, Store, Users } from "lucide-react";

export type PackageListItem = {
  _id: string;
  name: string;
  shortDescription: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  images?: string[];
  businessId?: { businessName?: string } | null;
};

type PackageCardProps = {
  pkg: PackageListItem;
  priority?: boolean;
};

export default function PackageCard({ pkg, priority = false }: PackageCardProps) {
  const reduce = useReducedMotion();
  const cover = pkg.images?.[0];
  const businessName = pkg.businessId?.businessName;

  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduce ? 0 : 0.55, ease: "easeOut" }}
      className="h-full"
    >
      <Link
        href={`/packages/${pkg._id}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] shadow-[0_8px_30px_rgba(48,40,33,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_40px_rgba(48,40,33,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B77945] focus-visible:ring-offset-2"
      >
        {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F5EBDD]">
        {cover ? (
          <Image
            src={cover}
            alt={pkg.name}
            fill
            priority={priority}
            unoptimized
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#B77945]/60">
            <ImageOff size={32} aria-hidden="true" />
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-[#B77945] px-3 py-1 text-xs font-semibold text-white shadow-sm">
          {pkg.category}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h2
          title={pkg.name}
          className="line-clamp-1 font-serif text-lg font-bold text-[#302821]"
        >
          {pkg.name}
        </h2>

        <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-5 text-[#6F655B]">
          {pkg.shortDescription}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="text-xl font-bold text-[#8F5A2C]">
            ৳{pkg.pricePerPerson.toLocaleString("en-US")}
            <span className="ml-1 text-sm font-medium text-[#81776D]">
              / person
            </span>
          </p>

          <span className="inline-flex items-center gap-1 rounded-full border border-[#E9DFD1] bg-[#F7F5EF] px-2.5 py-1 text-xs font-medium text-[#6F655B]">
            <Users size={12} aria-hidden="true" />
            Min. {pkg.minGuests} guests
          </span>
        </div>

        {businessName && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-[#81776D]">
            <Store size={13} aria-hidden="true" className="shrink-0" />
            <span className="truncate">By {businessName}</span>
          </p>
        )}

        <div className="mt-auto pt-5">
          <span className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#B77945] text-sm font-semibold text-white transition-colors group-hover:bg-[#98663A]">
            View Details
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </span>
        </div>
        </div>
      </Link>
    </motion.div>
  );
}