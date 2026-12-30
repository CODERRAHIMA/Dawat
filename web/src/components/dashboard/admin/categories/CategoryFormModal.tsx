"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { uploadImageToImgBB } from "@/lib/upload-image";
import {
  ICON_OPTIONS,
  type CategoryItem,
  type CategoryPayload,
} from "./category.constants";

interface CategoryFormModalProps {
  isOpen: boolean;
  editingCategory: CategoryItem | null;
  isSubmitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (payload: CategoryPayload) => Promise<void>;
}

interface CategoryFormBodyProps {
  editingCategory: CategoryItem | null;
  isSubmitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (payload: CategoryPayload) => Promise<void>;
}

function CategoryFormBody({
  editingCategory,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: CategoryFormBodyProps) {
  const [name, setName] = useState(editingCategory?.name ?? "");
  const [description, setDescription] = useState(
    editingCategory?.description ?? "",
  );
  const [image, setImage] = useState(editingCategory?.image ?? "");
  const [icon, setIcon] = useState(editingCategory?.icon || "utensils");
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);
    setIsUploading(true);
    try {
      const uploadedUrl = await uploadImageToImgBB(file);
      if (!uploadedUrl) {
        throw new Error("Image upload failed");
      }
      setImage(uploadedUrl);
    } catch {
      setFormError("Could not upload image. Please try again or paste a URL.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !description.trim() || !image.trim()) {
      setFormError("Name, description, and image are required.");
      return;
    }

    await onSubmit({
      name: name.trim(),
      description: description.trim(),
      image: image.trim(),
      icon,
    });
  };

  const displayError = formError || serverError;

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      {displayError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {displayError}
        </div>
      )}

      {/* Category Name */}
      <div>
        <label
          htmlFor="cat-name"
          className="mb-1.5 block text-sm font-medium text-[#302821]"
        >
          Category Name
        </label>
        <input
          id="cat-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Wedding"
          className="w-full rounded-xl border border-[#D5C3AC] bg-white px-3.5 py-2.5 text-sm text-[#302821] outline-none transition focus:border-[#B77945]"
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="cat-description"
          className="mb-1.5 block text-sm font-medium text-[#302821]"
        >
          Short Description
        </label>
        <textarea
          id="cat-description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief summary shown on category cards"
          className="w-full rounded-xl border border-[#D5C3AC] bg-white px-3.5 py-2.5 text-sm text-[#302821] outline-none transition focus:border-[#B77945]"
        />
      </div>

      {/* Image Upload + URL Fallback */}
      <div>
        <label
          htmlFor="cat-image-url"
          className="mb-1.5 block text-sm font-medium text-[#302821]"
        >
          Category Image
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D5C3AC] bg-[#F5EBDD] px-3.5 py-2.5 text-xs font-semibold text-[#302821] transition hover:bg-[#EFE8DB]">
            {isUploading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={15} />
                Upload Image
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              disabled={isUploading || isSubmitting}
              className="hidden"
            />
          </label>

          <input
            id="cat-image-url"
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="/categories/wedding.jpg or https://..."
            className="flex-1 rounded-xl border border-[#D5C3AC] bg-white px-3.5 py-2.5 text-sm text-[#302821] outline-none transition focus:border-[#B77945]"
          />
        </div>

        {image.trim() && (
          <div className="relative mt-3 aspect-[16/9] w-44 overflow-hidden rounded-xl border border-[#E9DFD1] bg-[#F5EBDD]">
            <Image
              src={image.trim()}
              alt="Category preview"
              fill
              sizes="176px"
              className="object-cover"
            />
          </div>
        )}
      </div>

      {/* Icon Selector */}
      <div>
        <span className="mb-1.5 block text-sm font-medium text-[#302821]">
          Badge Icon
        </span>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {ICON_OPTIONS.map(({ key, label, Icon }) => {
            const selected = icon === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setIcon(key)}
                title={label}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-medium transition ${
                  selected
                    ? "border-[#B77945] bg-[#B77945] text-white"
                    : "border-[#E9DFD1] bg-white text-[#6F655B] hover:border-[#D5C3AC] hover:text-[#302821]"
                }`}
              >
                <Icon size={16} strokeWidth={1.8} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2.5 border-t border-[#EFE8DB] pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-xl border border-[#D5C3AC] px-4 py-2 text-sm font-medium text-[#302821] transition hover:bg-[#EFE8DB]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#B77945] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#98663A] disabled:opacity-60"
        >
          {isSubmitting && <Loader2 size={15} className="animate-spin" />}
          {editingCategory ? "Save Changes" : "Create Category"}
        </button>
      </div>
    </form>
  );
}

export default function CategoryFormModal({
  isOpen,
  editingCategory,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#EFE8DB] pb-4">
          <h2
            id="category-modal-title"
            className="font-serif text-xl font-bold text-[#302821]"
          >
            {editingCategory ? "Edit Category" : "Add Catering Category"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#6F655B] transition hover:bg-[#EFE8DB] hover:text-[#302821]"
          >
            <X size={18} />
          </button>
        </div>

        <CategoryFormBody
          key={editingCategory?._id ?? "new-category"}
          editingCategory={editingCategory}
          isSubmitting={isSubmitting}
          serverError={serverError}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </div>
    </div>
  );
}
