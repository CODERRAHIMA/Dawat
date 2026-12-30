"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import type { CategoryItem } from "./category.constants";

interface CategoryDeleteDialogProps {
  category: CategoryItem | null;
  isDeleting: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export default function CategoryDeleteDialog({
  category,
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}: CategoryDeleteDialogProps) {
  if (!category) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-category-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2
              id="delete-category-title"
              className="font-serif text-lg font-bold text-[#302821]"
            >
              Delete &ldquo;{category.name}&rdquo;?
            </h2>
            <p className="mt-1 text-sm text-[#6F655B]">
              This removes the category permanently. If existing packages use
              it, deletion will be blocked automatically.
            </p>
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
            disabled={isDeleting}
            className="rounded-xl border border-[#D5C3AC] px-4 py-2 text-sm font-medium text-[#302821] transition hover:bg-[#EFE8DB]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {isDeleting && <Loader2 size={15} className="animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
