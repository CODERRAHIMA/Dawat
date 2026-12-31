"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import {
  categoryOptions,
  fetchCategoryOptions,
  type CategoryOption,
} from "@/lib/package-options";

const packageCategoryOptions = categoryOptions.filter(
  (option) => option.value !== "all",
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
  const [liveCategories, setLiveCategories] = useState<CategoryOption[]>(() =>
    categoryOptions
      .filter((opt) => opt.value !== "all")
      .map((opt) => ({ label: opt.label, value: opt.value })),
  );

  useEffect(() => {
    let active = true;
    void fetchCategoryOptions(false).then((items) => {
      if (!active || items.length === 0) return;
      setLiveCategories(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedCategoryLabel =
    liveCategories.find((opt) => opt.value === category)?.label ?? category;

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
          <Select
            value={category}
            onValueChange={(nextValue) => {
              if (nextValue !== null) setCategory(nextValue);
            }}
          >
            <SelectTrigger
              id="pkg-category"
              aria-label="Catering Category"
              className="h-11! w-full cursor-pointer justify-between rounded-xl border-[#E9DFD1] bg-white px-3.5 text-sm shadow-none transition-colors hover:border-[#D5C3AC] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20"
            >
              <SelectValue className="truncate font-medium text-[#302821]">
                {selectedCategoryLabel}
              </SelectValue>
            </SelectTrigger>

            <SelectContent
              side="bottom"
              align="start"
              sideOffset={6}
              alignItemWithTrigger={false}
              className="min-w-[var(--anchor-width)] rounded-xl border-[#E9DFD1] bg-[#FFFCF7] p-1.5 shadow-[0_12px_32px_rgba(48,40,33,0.12)]"
            >
              {liveCategories.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  className="cursor-pointer rounded-lg py-2 text-sm text-[#302821] focus:bg-[#F5EBDD] focus:text-[#302821] data-[highlighted]:bg-[#F5EBDD]! data-[highlighted]:text-[#302821]! data-[selected]:font-semibold data-[selected]:text-[#8F5A2C] data-[state=checked]:font-semibold data-[state=checked]:text-[#8F5A2C]"
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
