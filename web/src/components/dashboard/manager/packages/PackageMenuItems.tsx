"use client";

import { useState, type ChangeEvent } from "react";
import {
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


import { foodCategoryOptions, type MenuItem } from "@/lib/package-options";
import { uploadImageToImgBB } from "@/lib/upload-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  menuItems: MenuItem[];
  menuDraft: MenuItem;
  setMenuDraft: (value: MenuItem | ((prev: MenuItem) => MenuItem)) => void;
  editingMenuIndex: number | null;
  menuError: string | null;
  onSave: () => void;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  onCancelEdit: () => void;
  onUploadingChange?: (uploading: boolean) => void;
};

export default function PackageMenuItems({
  menuItems,
  menuDraft,
  setMenuDraft,
  editingMenuIndex,
  menuError,
  onSave,
  onEdit,
  onDelete,
  onCancelEdit,
  onUploadingChange,
}: Props) {
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file || uploadingImage) return;

    try {
      setUploadingImage(true);
      onUploadingChange?.(true);
      setUploadError(null);

      const url = await uploadImageToImgBB(file);
      setMenuDraft((prev) => ({
        ...prev,
        image: url,
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload item image.",
      );
    } finally {
      setUploadingImage(false);
      onUploadingChange?.(false);
    }
  };

  const handleRemoveDraftImage = () => {
    setMenuDraft((prev) => ({
      ...prev,
      image: "",
    }));
    setUploadError(null);
  };

  return (
    <section className="space-y-4 border-t border-[#E9DFD1] pt-5">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[#81776D]">
        Included Menu Items ({menuItems.length}) *
      </h3>

      <div className="space-y-3 rounded-2xl border border-[#E9DFD1] bg-[#F7F5EF]/70 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="menu-name" className="text-[#44382E]">
              Item Name
            </Label>
            <Input
              id="menu-name"
              value={menuDraft.name}
              onChange={(e) =>
                setMenuDraft((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              placeholder="Chicken Roast"
              className="h-10 rounded-xl border-[#E9DFD1] bg-white"
            />
          </div>

                    <div className="space-y-1.5">
            <Label htmlFor="menu-cat" className="text-[#44382E]">
              Food Category
            </Label>
            <Select
              value={menuDraft.category}
              onValueChange={(nextValue) => {
                if (nextValue !== null) {
                  setMenuDraft((prev) => ({
                    ...prev,
                    category: nextValue,
                  }));
                }
              }}
            >
              <SelectTrigger
                id="menu-cat"
                aria-label="Food Category"
                className="h-10! w-full cursor-pointer justify-between rounded-xl border-[#E9DFD1] bg-white px-3.5 text-sm shadow-none transition-colors hover:border-[#D5C3AC] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20"
              >
                <SelectValue className="truncate font-medium text-[#302821]">
                  {menuDraft.category}
                </SelectValue>
              </SelectTrigger>

              <SelectContent
                side="bottom"
                align="start"
                sideOffset={6}
                alignItemWithTrigger={false}
                className="min-w-[var(--anchor-width)] rounded-xl border-[#E9DFD1] bg-[#FFFCF7] p-1.5 shadow-[0_12px_32px_rgba(48,40,33,0.12)]"
              >
                {foodCategoryOptions.map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    className="cursor-pointer rounded-lg py-2 text-sm text-[#302821] focus:bg-[#F5EBDD] focus:text-[#302821] data-[highlighted]:bg-[#F5EBDD]! data-[highlighted]:text-[#302821]! data-[selected]:font-semibold data-[selected]:text-[#8F5A2C] data-[state=checked]:font-semibold data-[state=checked]:text-[#8F5A2C]"
                  >
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="menu-desc" className="text-[#44382E]">
              Short Description
            </Label>
            <Input
              id="menu-desc"
              value={menuDraft.description}
              onChange={(e) =>
                setMenuDraft((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Traditional aromatic chicken roast with mildly spiced gravy."
              className="h-10 rounded-xl border-[#E9DFD1] bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="menu-img-upload" className="text-[#44382E]">
              Item Image (Optional)
            </Label>

            {menuDraft.image ? (
              <div className="flex h-10 items-center justify-between gap-2 rounded-xl border border-[#E9DFD1] bg-white px-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <img
                    src={menuDraft.image}
                    alt={menuDraft.name || "Menu item preview"}
                    className="size-7 shrink-0 rounded-md border border-[#E9DFD1] object-cover"
                  />
                  <span className="truncate text-xs font-medium text-[#302821]">
                    Image uploaded
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <label
                    htmlFor="menu-img-upload"
                    className="cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium text-[#98663A] hover:bg-[#F5EBDD]"
                  >
                    {uploadingImage ? "..." : "Change"}
                  </label>
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={handleRemoveDraftImage}
                    aria-label="Remove item image"
                    className="flex size-6 items-center justify-center rounded-md text-[#6F655B] hover:bg-[#B5472E]/10 hover:text-[#B5472E] disabled:opacity-50"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="menu-img-upload"
                className={`flex h-10 items-center justify-center gap-2 rounded-xl border border-dashed px-3 text-xs font-medium transition-colors ${
                  uploadingImage
                    ? "cursor-wait border-[#B77945]/50 bg-white text-[#6F655B]"
                    : "cursor-pointer border-[#D8CBB8] bg-white text-[#44382E] hover:border-[#B77945] hover:bg-[#FFFCF7]"
                }`}
              >
                {uploadingImage ? (
                  <>
                    <Loader2
                      size={14}
                      className="animate-spin text-[#B77945]"
                    />
                    Uploading...
                  </>
                ) : (
                  <>
                    <ImagePlus size={14} className="text-[#B77945]" />
                    Upload photo (PNG, JPG, WebP)
                  </>
                )}
              </label>
            )}

            <input
              id="menu-img-upload"
              type="file"
              accept="image/*"
              disabled={uploadingImage}
              onChange={handleImageUpload}
              className="sr-only"
            />
          </div>
        </div>

        {(menuError || uploadError) && (
          <p className="text-xs font-medium text-[#B5472E]">
            {uploadError || menuError}
          </p>
        )}

        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            disabled={uploadingImage}
            onClick={() => {
              setUploadError(null);
              onSave();
            }}
            className="h-9 gap-1.5 rounded-xl bg-[#302821] px-4 text-xs font-semibold text-white hover:bg-[#44382E]"
          >
            <Plus size={14} />
            {editingMenuIndex !== null ? "Update Menu Item" : "Add Menu Item"}
          </Button>

          {editingMenuIndex !== null && (
            <Button
              type="button"
              variant="ghost"
              disabled={uploadingImage}
              onClick={() => {
                setUploadError(null);
                onCancelEdit();
              }}
              className="h-9 rounded-xl text-xs text-[#6F655B]"
            >
              Cancel Edit
            </Button>
          )}
        </div>
      </div>

      {menuItems.length > 0 && (
        <div className="flex flex-col gap-2.5">
          {menuItems.map((item, index) => (
            <div
              key={`${item.name}-${index}`}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E9DFD1] bg-white p-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="size-12 shrink-0 rounded-lg border border-[#E9DFD1] object-cover"
                  />
                ) : (
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-[#E9DFD1] bg-[#F7F5EF] text-[#B77945]">
                    <UtensilsCrossed size={18} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#302821]">
                      {item.name}
                    </p>
                    <span className="shrink-0 rounded-full bg-[#F5EBDD] px-2.5 py-0.5 text-[11px] font-medium text-[#98663A]">
                      {item.category}
                    </span>
                  </div>

                  <p className="mt-0.5 line-clamp-1 text-xs text-[#6F655B]">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(index)}
                  aria-label={`Edit ${item.name}`}
                  className="size-8 rounded-lg text-[#6F655B] hover:bg-[#F5EBDD] hover:text-[#302821]"
                >
                  <Pencil size={15} />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(index)}
                  aria-label={`Remove ${item.name}`}
                  className="size-8 rounded-lg text-[#6F655B] hover:bg-[#B5472E]/10 hover:text-[#B5472E]"
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
