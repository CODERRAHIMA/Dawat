export type UserRole = "customer" | "manager" | "admin";

export interface PlatformUser {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  createdAt?: string;
}

export type CustomerFilterTab = "all" | UserRole;

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

export const CUSTOMER_TABS: { label: string; value: CustomerFilterTab }[] = [
  { label: "All", value: "all" },
  { label: "Customer", value: "customer" },
  { label: "Manager", value: "manager" },
  { label: "Admin", value: "admin" },
];

export const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: "Customer", value: "customer" },
  { label: "Manager", value: "manager" },
  { label: "Admin", value: "admin" },
];

export const ROLE_BADGE_STYLE: Record<UserRole, string> = {
  customer: "bg-[#F5EBDD] text-[#6F655B]",
  manager: "bg-[#FDF0DD] text-[#B77945]",
  admin: "bg-[#E8F0E5] text-[#557A48]",
};

export function normalizeRole(role?: string): UserRole {
  const lower = (role ?? "customer").trim().toLowerCase();
  if (lower === "manager" || lower === "admin") return lower;
  return "customer";
}