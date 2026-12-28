import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageSearch, TriangleAlert } from "lucide-react";

import PackageCard, {
  type PackageListItem,
} from "@/components/packages/PackageCard";
import PackageFilters from "@/components/packages/PackageFilters";
import {
  categoryOptions,
  priceRangeOptions,
  sortOptions,
} from "@/lib/package-options";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_LIMIT = 9;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PackagesResponse = {
  data: PackageListItem[];
  meta: { total: number; page: number; limit: number; totalPages: number };
};

type Filters = ReturnType<typeof parseFilters>;

function parseFilters(params: Record<string, string | string[] | undefined>) {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? "";
  };

  const category = get("category");
  const sort = get("sort");

  return {
    q: get("q").trim().slice(0, 80),
    category: categoryOptions.some((o) => o.value === category) ? category : "all",
    price: priceRangeOptions.find((o) => o.value === get("price")) ?? priceRangeOptions[0],
    sort: sortOptions.some((o) => o.value === sort) ? sort : "default",
    page: Math.max(1, Number.parseInt(get("page"), 10) || 1),
  };
}

async function fetchPackages(filters: Filters): Promise<PackagesResponse | null> {
  const query = new URLSearchParams({
    page: String(filters.page),
    limit: String(PAGE_LIMIT),
    sort: filters.sort,
  });

  if (filters.q) query.set("q", filters.q);
  if (filters.category !== "all") query.set("category", filters.category);
  if (filters.price.min > 0) query.set("minPrice", String(filters.price.min));
  if (Number.isFinite(filters.price.max)) {
    query.set("maxPrice", String(filters.price.max));
  }

  try {
    const res = await fetch(`${API_URL}/packages?${query}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as PackagesResponse;
  } catch {
    return null;
  }
}

function buildHref(filters: Filters, page: number) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.category !== "all") query.set("category", filters.category);
  if (filters.price.value !== "all") query.set("price", filters.price.value);
  if (filters.sort !== "default") query.set("sort", filters.sort);
  if (page > 1) query.set("page", String(page));

  const qs = query.toString();
  return qs ? `/packages?${qs}` : "/packages";
}

function getPageNumbers(current: number, total: number) {
  const pages = [1, total, current - 1, current, current + 1]
    .filter((p) => p >= 1 && p <= total)
    .filter((p, i, arr) => arr.indexOf(p) === i)
    .sort((a, b) => a - b);

  const result: (number | "gap")[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) result.push("gap");
    result.push(p);
  });
  return result;
}

function Pagination({
  filters,
  totalPages,
}: {
  filters: Filters;
  totalPages: number;
}) {
  const { page } = filters;
  const linkBase =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors";

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex flex-wrap items-center justify-center gap-1.5"
    >
      {page > 1 ? (
        <Link
          href={buildHref(filters, page - 1)}
          className={`${linkBase} gap-1 text-[#44382E] hover:bg-[#F5EBDD]`}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span className={`${linkBase} gap-1 text-[#A99B8A]`} aria-disabled="true">
          <ChevronLeft size={16} aria-hidden="true" />
          Previous
        </span>
      )}

      {getPageNumbers(page, totalPages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-[#A99B8A]">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={buildHref(filters, item)}
            aria-current={item === page ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={`${linkBase} ${
              item === page
                ? "bg-[#B77945] font-semibold text-white"
                : "text-[#44382E] hover:bg-[#F5EBDD]"
            }`}
          >
            {item}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link
          href={buildHref(filters, page + 1)}
          className={`${linkBase} gap-1 text-[#44382E] hover:bg-[#F5EBDD]`}
        >
          Next
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      ) : (
        <span className={`${linkBase} gap-1 text-[#A99B8A]`} aria-disabled="true">
          Next
          <ChevronRight size={16} aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const filters = parseFilters(await searchParams);
  const result = await fetchPackages(filters);

  const packages = result?.data ?? [];
  const meta = result?.meta;

  return (
    <main className="min-h-screen bg-[#F7F5EF] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm text-[#81776D]">
          <Link href="/" className="transition-colors hover:text-[#B77945]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span aria-current="page" className="text-[#44382E]">
            Packages
          </span>
        </nav>

        {/* Heading */}
        <header className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-serif text-4xl font-bold text-[#302821] sm:text-5xl">
              Catering Packages
            </h1>
            <p className="mt-3 text-base leading-7 text-[#6F655B]">
              Discover trusted catering packages for weddings, corporate events,
              and family celebrations with transparent per-person pricing.
            </p>
          </div>

          {meta && (
            <p className="shrink-0 text-sm text-[#6F655B]">
              Showing{" "}
              <span className="font-semibold text-[#302821]">{meta.total}</span>{" "}
              {meta.total === 1 ? "package" : "packages"} available
            </p>
          )}
        </header>



        {/* Filters */}
        <div className="mt-8">
          <PackageFilters total={meta?.total ?? null} />
        </div>

        {/* Results */}
        <div className="mt-8">
          {!result ? (
            <div className="flex flex-col items-center rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-16 text-center">
              <TriangleAlert size={36} className="text-[#B5472E]" aria-hidden="true" />
              <h2 className="mt-4 font-serif text-xl font-bold text-[#302821]">
                Unable to load packages
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-[#6F655B]">
                Something went wrong while loading catering packages. Please try again.
              </p>
              <Link
                href={buildHref(filters, filters.page)}
                className="mt-6 inline-flex h-11 items-center rounded-xl bg-[#B77945] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#98663A]"
              >
                Try again
              </Link>
            </div>
          ) : packages.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-16 text-center">
              <PackageSearch size={36} className="text-[#B77945]" aria-hidden="true" />
              <h2 className="mt-4 font-serif text-xl font-bold text-[#302821]">
                No packages found
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-[#6F655B]">
                Try a different search or adjust your filters.
              </p>
              <Link
                href="/packages"
                className="mt-6 inline-flex h-11 items-center rounded-xl border border-[#E9DFD1] bg-white px-6 text-sm font-semibold text-[#44382E] transition-colors hover:bg-[#F5EBDD]"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg, index) => (
                  <PackageCard key={pkg._id} pkg={pkg} priority={index < 3} />
                ))}
              </div>

              {meta && meta.totalPages > 1 && (
                <Pagination filters={filters} totalPages={meta.totalPages} />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}