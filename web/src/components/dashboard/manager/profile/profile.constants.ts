export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface ManagerBusinessProfile {
  _id?: string;
  managerId: string;
  businessName: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  logo?: string | null;
  approvalStatus?: ApprovalStatus;
  isActive?: boolean;
}

export interface BusinessProfilePayload {
  businessName: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  logo: string | null;
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

export const APPROVAL_BADGE_MAP: Record<
  ApprovalStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pending Review",
    className: "bg-[#FDF0DD] text-[#B77945]",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-[#E8F0E5] text-[#557A48]",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-100 text-red-700",
  },
};
