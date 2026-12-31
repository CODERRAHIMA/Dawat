export const categoryOptions = [
  { label: "All", value: "all" },
  { label: "Wedding", value: "Wedding" },
  { label: "Corporate Event", value: "Corporate Event" },
  { label: "Birthday Party", value: "Birthday Party" },
  { label: "Outdoor Event", value: "Outdoor Event" },
  { label: "Family Gathering", value: "Family Gathering" },
] as const;

export type CategoryOption = {
  label: string;
  value: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

export async function fetchCategoryOptions(
  includeAll = false,
): Promise<CategoryOption[]> {
  const fallback: CategoryOption[] = categoryOptions
    .filter((opt) => includeAll || opt.value !== "all")
    .map((opt) => ({ label: opt.label, value: opt.value }));

  try {
    const res = await fetch(`${API_BASE}/categories`, { cache: "no-store" });
    if (!res.ok) return fallback;

    const json = await res.json();
    const rows: { name?: string }[] = Array.isArray(json?.data)
      ? json.data
      : [];

    const dynamic = rows
      .map((row) => String(row.name ?? "").trim())
      .filter(Boolean)
      .map((name) => ({ label: name, value: name }));

    if (dynamic.length === 0) return fallback;

    return includeAll
      ? [{ label: "All", value: "all" }, ...dynamic]
      : dynamic;
  } catch {
    return fallback;
  }
}

export const priceRangeOptions = [
  { label: "Any Price", value: "all", min: 0, max: Infinity },
  { label: "Under ৳500", value: "0-500", min: 0, max: 499 },
  { label: "৳500 – ৳1000", value: "500-1000", min: 500, max: 1000 },
  { label: "৳1000 – ৳1,500", value: "1001-1500", min: 1001, max: 1500 },
  { label: "৳1,500+", value: "1500-plus", min: 1501, max: Infinity },
] as const;

export const sortOptions = [
  { label: "Default", value: "default" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
] as const;

export const foodCategoryOptions = [
  "Main Course",
  "Rice",
  "Side Dish",
  "Dessert",
  "Beverage",
  "Other",
] as const;

export type MenuItem = {
  _id?: string;
  name: string;
  description: string;
  category: string;
  image?: string | null;
};

export type PackageStatus = "DRAFT" | "PUBLISHED";

export type ManagerPackage = {
  _id: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number | null;
  images: string[];
  menuItems: MenuItem[];
  additionalInfo: string[];
  currency: string;
  status: PackageStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
};
