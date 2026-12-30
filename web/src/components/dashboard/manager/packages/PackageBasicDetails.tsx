"use client";

import {
  categoryOptions,
} from "@/lib/package-options";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const packageCategoryOptions = categoryOptions.filter(
  (option) => option.value !== "all"
);

type Props = {
  name: string;
  setName: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  shortDescription: string;
  setShortDescription: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  pricePerPerson: string;
  setPricePerPerson: (value: string) => void;
  minGuests: string;
  setMinGuests: (value: string) => void;
  maxGuests: string;
  setMaxGuests: (value: string) => void;
};

export default function PackageBasicDetails({
  name,
  setName,
  category,
  setCategory,
  shortDescription,
  setShortDescription,
  description,
  setDescription,
  pricePerPerson,
  setPricePerPerson,
  minGuests,
  setMinGuests,
  maxGuests,
  setMaxGuests,
}: Props) {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[#81776D]">
        Package Details
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pkg-name" className="text-[#44382E]">
            Package Name *
          </Label>
          <Input
            id="pkg-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Royal Wedding Feast"
            required
            className="h-11 rounded-xl border-[#E9DFD1] bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pkg-category" className="text-[#44382E]">
            Catering Category *
          </Label>
          <select
            id="pkg-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#E9DFD1] bg-white px-3 text-sm text-[#302821] outline-none focus:border-[#B77945]"
          >
            {packageCategoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pkg-short-desc" className="text-[#44382E]">
          Short Summary
        </Label>
        <Input
          id="pkg-short-desc"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="An elegant wedding buffet featuring rich Bengali favourites."
          className="h-11 rounded-xl border-[#E9DFD1] bg-white"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pkg-desc" className="text-[#44382E]">
          Package Description *
        </Label>
        <textarea
          id="pkg-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the full catering experience, dishes, and presentation..."
          required
          className="w-full rounded-xl border border-[#E9DFD1] bg-white px-3.5 py-2.5 text-sm text-[#302821] outline-none placeholder:text-[#A99B8A] focus:border-[#B77945]"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="pkg-price" className="text-[#44382E]">
            Price / Person (BDT) *
          </Label>
          <Input
            id="pkg-price"
            type="number"
            min={1}
            value={pricePerPerson}
            onChange={(e) => setPricePerPerson(e.target.value)}
            placeholder="1450"
            required
            className="h-11 rounded-xl border-[#E9DFD1] bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pkg-min" className="text-[#44382E]">
            Min Guests *
          </Label>
          <Input
            id="pkg-min"
            type="number"
            min={1}
            value={minGuests}
            onChange={(e) => setMinGuests(e.target.value)}
            placeholder="100"
            required
            className="h-11 rounded-xl border-[#E9DFD1] bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pkg-max" className="text-[#44382E]">
            Max Guests
          </Label>
          <Input
            id="pkg-max"
            type="number"
            min={1}
            value={maxGuests}
            onChange={(e) => setMaxGuests(e.target.value)}
            placeholder="500"
            className="h-11 rounded-xl border-[#E9DFD1] bg-white"
          />
        </div>
      </div>
    </section>
  );
}
