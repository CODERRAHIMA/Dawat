export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface ManagerBusiness {
  _id: string;
  managerId?: string;
  businessName: string;
  description?: string;
  email: string;
  phone?: string;
  address?: string;
  logo?: string | null;
  approvalStatus?: ApprovalStatus;
  isActive?: boolean;
  createdAt?: string;
}

export type ManagerFilterTab = "all" | "pending" | "active" | "inactive";

export type ManagerDialogAction =
  | "APPROVE"
  | "REJECT"
  | "ACTIVATE"
  | "DEACTIVATE";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

export const MANAGER_TABS: { label: string; value: ManagerFilterTab }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];
