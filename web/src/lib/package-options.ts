export const categoryOptions = [
  { label: "All", value: "all" },
  { label: "Wedding", value: "Wedding" },
  { label: "Corporate Event", value: "Corporate Event" },
  { label: "Birthday Party", value: "Birthday Party" },
  { label: "Outdoor Event", value: "Outdoor Event" },
  { label: "Family Gathering", value: "Family Gathering" },
] as const;

export const priceRangeOptions = [
  { label: "Any Price", value: "all", min: 0, max: Infinity },
  { label: "Under ৳500", value: "0-500", min: 0, max: 499 },
  { label: "৳500 – ৳1000", value: "500-1000", min: 500, max: 1000 },
  { label: "৳1000 – ৳1,500", value: "1000-1200", min: 1001, max: 1500 },
  { label: "৳1,500+", value: "1500-plus", min: 1501, max: Infinity },
] as const;

export const sortOptions = [
  { label: "Default", value: "default" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
] as const;