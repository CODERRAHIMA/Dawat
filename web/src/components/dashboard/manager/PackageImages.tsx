"use client";

import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  imageInput: string;
  setImageInput: (value: string) => void;
  images: string[];
  onAddImage: () => void;
  onRemoveImage: (index: number) => void;
};

export default function PackageImages({
  imageInput,
  setImageInput,
  images,
  onAddImage,
  onRemoveImage,
}: Props) {
  return (
    <section className="space-y-3 border-t border-[#E9DFD1] pt-5">
      <Label htmlFor="pkg-image" className="text-[#44382E]">
        Package Images *
      </Label>

      <div className="flex gap-2">
        <Input
          id="pkg-image"
          type="url"
          value={imageInput}
          onChange={(e) => setImageInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAddImage();
            }
          }}
          placeholder="https://unsplash.com..."
          className="h-11 rounded-xl border-[#E9DFD1] bg-white"
        />

        <Button
          type="button"
          onClick={onAddImage}
          variant="outline"
          className="h-11 shrink-0 gap-1.5 rounded-xl border-[#E9DFD1] bg-white px-4 text-[#302821] hover:bg-[#F7F5EF]"
        >
          <Plus size={16} />
          Add
        </Button>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="group relative overflow-hidden rounded-xl border border-[#E9DFD1] bg-white"
            >
              <img
                src={url}
                alt={`Package image ${index + 1}`}
                className="h-24 w-full object-cover"
              />

              <button
                type="button"
                onClick={() => onRemoveImage(index)}
                aria-label="Remove image"
                className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-[#302821]/85 text-white hover:bg-[#B5472E]"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
