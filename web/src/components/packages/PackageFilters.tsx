"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  categoryOptions,
  fetchCategoryOptions,
  priceRangeOptions,
  sortOptions,
  type CategoryOption,
} from "@/lib/package-options";

type Option = {
  readonly label: string;
  readonly value: string;
};

type FilterKey = "category" | "price" | "sort";

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly Option[];
  onChange: (value: string) => void;
}) {
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? value;

  return (
    <Select
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) onChange(nextValue);
      }}
    >
      <SelectTrigger
        aria-label={label}
        className="h-11! w-full cursor-pointer justify-between rounded-xl border-[#E9DFD1] bg-white px-3.5 text-sm shadow-none transition-colors hover:border-[#D5C3AC] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20 lg:w-[205px]"
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          <span className="shrink-0 text-[#857869]">{label}:</span>

          <SelectValue className="truncate font-medium text-[#302821]">
            {selectedLabel}
          </SelectValue>
        </span>
      </SelectTrigger>

      <SelectContent
        side="bottom"
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className="min-w-[var(--anchor-width)] rounded-xl border-[#E9DFD1] bg-[#FFFCF7] p-1.5 shadow-[0_12px_32px_rgba(48,40,33,0.12)]"
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="cursor-pointer rounded-lg py-2 text-sm text-[#302821] focus:bg-[#F5EBDD] focus:text-[#302821] data-[highlighted]:bg-[#F5EBDD]! data-[highlighted]:text-[#302821]! data-[selected]:font-semibold data-[selected]:text-[#8F5A2C] data-[state=checked]:font-semibold data-[state=checked]:text-[#8F5A2C]"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function PackageFilters({ total }: { total: number | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");

const [liveCategories, setLiveCategories] = useState<CategoryOption[]>(() =>
  categoryOptions.map((opt) => ({ label: opt.label, value: opt.value })),
);

useEffect(() => {
  let active = true;
  void fetchCategoryOptions(true).then((items) => {
    if (active && items.length > 0) {
      setLiveCategories(items);
    }
  });
  return () => {
    active = false;
  };
}, []);


  // Get current filter value from URL
  const pick = (
    key: FilterKey,
    options: readonly Option[],
    fallback: string,
  ) => {
    const value = searchParams.get(key);

    return value && options.some((option) => option.value === value)
      ? value
      : fallback;
  };

  const category = pick("category", liveCategories, "all");
  const price = pick("price", priceRangeOptions, "all");
  const sort = pick("sort", sortOptions, "default");

  const hasFilters =
    Boolean(search.trim()) ||
    Boolean(searchParams.get("q")) ||
    category !== "all" ||
    price !== "all" ||
    sort !== "default";

  // Update URL parameters
  const updateParams = (changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);

    Object.entries(changes).forEach(([key, value]) => {
      if (value && value !== "all" && value !== "default") {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });

    // Reset pagination when filters change
    next.delete("page");

    const query = next.toString();

    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  };

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      const current =
        new URLSearchParams(window.location.search).get("q") ?? "";

      if (search.trim() !== current) {
        updateParams({ q: search.trim() });
      }
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Clear all filters
  const clearFilters = () => {
    setSearch("");

    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  };

  return (
    <section
      aria-label="Filter packages"
      className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-4 shadow-[0_8px_30px_rgba(48,40,33,0.04)] sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-center">
        {/* Search */}
        <div className="relative sm:col-span-2 lg:flex-1">
          <Search
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#857869]"
          />

          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages by name..."
            aria-label="Search packages by name"
            maxLength={80}
            className="h-11 rounded-xl border-[#E9DFD1] bg-white pl-10 text-base text-[#302821] shadow-none transition-colors hover:border-[#D5C3AC] placeholder:text-[#857869] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20 sm:text-sm"
          />
        </div>

        {/* Category Filter */}
        <FilterSelect
          label="Category"
          value={category}
          options={liveCategories}
          onChange={(value) => updateParams({ category: value })}
        />

        {/* Price Filter */}
        <FilterSelect
          label="Price"
          value={price}
          options={priceRangeOptions}
          onChange={(value) => updateParams({ price: value })}
        />

        {/* Sort Filter */}
        <FilterSelect
          label="Sort"
          value={sort}
          options={sortOptions}
          onChange={(value) => updateParams({ sort: value })}
        />
      </div>

      {/* Results and Clear Filters */}
      <div className="mt-4 flex min-h-9 items-center justify-between gap-3 border-t border-[#E9DFD1]/80 pt-3">
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 text-sm text-[#6F655B]"
        >
          {total !== null && (
            <>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#8F5A2C] px-2 text-xs font-bold tabular-nums text-[#FFFCF7]">
                {total}
              </span>
              <span>
                {total === 1 ? "package" : "packages"} found
              </span>
            </>
          )}

          {isPending && (
            <Loader2
              size={14}
              aria-label="Updating results"
              className="animate-spin text-[#B77945]"
            />
          )}
        </p>

        <Button
          type="button"
          variant="ghost"
          disabled={!hasFilters}
          onClick={clearFilters}
          className={
            hasFilters
              ? "h-8 cursor-pointer gap-1.5 rounded-lg bg-[#F5EBDD] px-3 text-xs font-semibold text-[#8F5A2C] transition-colors hover:bg-[#B77945] hover:text-white"
              : "h-8 cursor-not-allowed gap-1.5 rounded-lg px-3 text-xs font-medium text-[#A99B8A] opacity-60"
          }
        >
          <X size={14} aria-hidden="true" />
          Clear filters
        </Button>
      </div>
    </section>
  );
}
