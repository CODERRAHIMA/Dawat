import {
  Briefcase,
  Cake,
  Flame,
  HeartHandshake,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export interface CategoryItem {
  _id: string;
  name: string;
  description: string;
  image: string;
  icon?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryPayload {
  name: string;
  description: string;
  image: string;
  icon: string;
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

export const ICON_OPTIONS: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: "heart-handshake", label: "Wedding", Icon: HeartHandshake },
  { key: "briefcase", label: "Corporate", Icon: Briefcase },
  { key: "cake", label: "Birthday", Icon: Cake },
  { key: "flame", label: "Outdoor", Icon: Flame },
  { key: "users", label: "Family", Icon: Users },
  { key: "utensils", label: "General", Icon: Utensils },
];

export const iconMap: Record<string, LucideIcon> = {
  "heart-handshake": HeartHandshake,
  briefcase: Briefcase,
  cake: Cake,
  flame: Flame,
  users: Users,
  utensils: Utensils,
};
