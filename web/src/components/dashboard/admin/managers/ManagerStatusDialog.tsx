"use client";

import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import type {
  ManagerBusiness,
  ManagerDialogAction,
} from "./manager.constants";

interface ManagerStatusDialogProps {
  manager: ManagerBusiness | null;
  action: ManagerDialogAction | null;
  isUpdating: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

const ACTION_CONFIG: Record<
  ManagerDialogAction,
  {
    label: string;
    description: string;
    isPositive: boolean;
    buttonClass: string;
  }
> = {
  APPROVE: {
    label: "Approve",
    description:
      "Approving authorizes this catering business to operate on the platform.",
    isPositive: true,
    buttonClass: "bg-emerald-600 hover:bg-emerald-700",
  },
  REJECT: {
    label: "Reject",
    description:
      "Rejecting marks this business application as rejected until reviewed again.",
    isPositive: false,
    buttonClass: "bg-[#B5472E] hover:bg-[#963822]",
  },
  ACTIVATE: {
    label: "Activate",
    description:
      "Activating restores this catering business's active access on the platform.",
    isPositive: true,
    buttonClass: "bg-emerald-600 hover:bg-emerald-700",
  },
  DEACTIVATE: {
    label: "Deactivate",
    description:
      "Deactivating restricts this business's access until re-enabled.",
    isPositive: false,
    buttonClass: "bg-[#B5472E] hover:bg-[#963822]",
  },
};

export default function ManagerStatusDialog({
  manager,
  action,
  isUpdating,
  errorMessage,
  onCancel,
  onConfirm,
}: ManagerStatusDialogProps) {
  if (!manager || !action) return null;

  const config = ACTION_CONFIG[action];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-status-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              config.isPositive
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {config.isPositive ? (
              <CheckCircle2 size={20} />
            ) : (
              <AlertTriangle size={20} />
            )}
          </div>

          <div>
            <h2
              id="manager-status-title"
              className="font-serif text-lg font-bold text-[#302821]"
            >
              {config.label} &ldquo;{manager.businessName}&rdquo;?
            </h2>
            <p className="mt-1 text-sm text-[#6F655B]">{config.description}</p>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isUpdating}
            className="rounded-xl border border-[#D5C3AC] px-4 py-2 text-sm font-medium text-[#302821] transition hover:bg-[#EFE8DB]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isUpdating}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60 ${config.buttonClass}`}
          >
            {isUpdating && <Loader2 size={15} className="animate-spin" />}
            {config.label}
          </button>
        </div>
      </div>
    </div>
  );
}
