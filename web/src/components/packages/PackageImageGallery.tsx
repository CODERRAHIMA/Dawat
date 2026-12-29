"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

type Props = {
  images: string[];
  packageName: string;
};

export default function PackageImageGallery({
  images,
  packageName,
}: Props) {
  const galleryImages = images.filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);

  const goToPrevious = useCallback(() => {
    setActiveIndex((current) =>
      current === 0 ? galleryImages.length - 1 : current - 1
    );
  }, [galleryImages.length]);

  const goToNext = useCallback(() => {
    setActiveIndex((current) =>
      current === galleryImages.length - 1 ? 0 : current + 1
    );
  }, [galleryImages.length]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") goToPrevious();
      if (event.key === "ArrowRight") goToNext();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToPrevious, goToNext]);

  if (galleryImages.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-[#EEE5D9] text-[#A99B8A]">
        <Images size={48} />
      </div>
    );
  }

  return (
    <div>
      {/* Main Image */}
      <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#EEE5D9]">
        <Image
          key={galleryImages[activeIndex]}
          src={galleryImages[activeIndex]}
          alt={`${packageName} - Image ${activeIndex + 1}`}
          fill
          priority
          unoptimized
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-opacity duration-300"
        />

        {galleryImages.length > 1 && (
          <>
            {/* Previous Button */}
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 flex size-10 cursor-pointer -translate-y-1/2 items-center justify-center rounded-full bg-[#FFFCF7]/95 text-[#44382E] shadow-md transition hover:bg-white hover:text-[#B77945]"
            >
              <ChevronLeft size={22} />
            </button>

            {/* Next Button */}
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next image"
              className="absolute right-4 top-1/2 flex size-10 cursor-pointer -translate-y-1/2 items-center justify-center rounded-full bg-[#FFFCF7]/95 text-[#44382E] shadow-md transition hover:bg-white hover:text-[#B77945]"
            >
              <ChevronRight size={22} />
            </button>

            {/* Image Counter */}
            <span className="absolute bottom-4 right-4 rounded-full bg-[#302821]/75 px-3 py-1 text-xs font-medium text-white">
              {activeIndex + 1} / {galleryImages.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnail Images */}
      {galleryImages.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {galleryImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                activeIndex === index
                  ? "border-[#B77945] opacity-100"
                  : "border-transparent opacity-75 hover:border-[#D7B18B] hover:opacity-100"
              }`}
            >
              <Image
                src={image}
                alt={`${packageName} thumbnail ${index + 1}`}
                fill
                unoptimized
                sizes="(max-width: 1024px) 25vw, 12vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
