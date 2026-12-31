"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";

import {
  categoryOptions,
  foodCategoryOptions,
  type MenuItem,
} from "@/lib/package-options";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { getAuthHeaders } from "@/lib/auth-client";

import PackageBasicDetails from "./PackageBasicDetails";
import PackageImages from "./PackageImages";
import PackageMenuItems from "./PackageMenuItems";
import PackageAdditionalInfo from "./PackageAdditionalInfo";

export type CreatePackagePayload = {
  email: string;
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
  currency: "BDT";
  isActive: boolean;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const packageCategoryOptions = categoryOptions.filter(
  (option) => option.value !== "all",
);

const EMPTY_MENU_ITEM: MenuItem = {
  name: "",
  description: "",
  category: foodCategoryOptions[0],
  image: "",
};

type AddPackageDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email?: string;
  onSuccess: () => Promise<void> | void;
};

export default function AddPackageDialog({
  open,
  onOpenChange,
  email,
  onSuccess,
}: AddPackageDialogProps) {
  // Package details
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(
    packageCategoryOptions[0].value,
  );
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [minGuests, setMinGuests] = useState("");
  const [maxGuests, setMaxGuests] = useState("");

  // Package images
  const [images, setImages] = useState<string[]>([]);
  const [uploadingPackageImages, setUploadingPackageImages] = useState(false);

  // Additional information
  const [infoInput, setInfoInput] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState<string[]>([]);

  // Menu items
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuDraft, setMenuDraft] = useState<MenuItem>(EMPTY_MENU_ITEM);
  const [editingMenuIndex, setEditingMenuIndex] = useState<number | null>(null);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [uploadingMenuImage, setUploadingMenuImage] = useState(false);

  // Form status
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isUploading = uploadingPackageImages || uploadingMenuImage;

  // Reset form
  const resetForm = () => {
    setName("");
    setCategory(packageCategoryOptions[0].value);
    setShortDescription("");
    setDescription("");
    setPricePerPerson("");
    setMinGuests("");
    setMaxGuests("");

    setImages([]);
    setUploadingPackageImages(false);

    setInfoInput("");
    setAdditionalInfo([]);

    setMenuItems([]);
    setMenuDraft(EMPTY_MENU_ITEM);
    setEditingMenuIndex(null);
    setMenuError(null);
    setUploadingMenuImage(false);

    setFormError(null);
  };

  // Package image handlers
  const handleAddUploadedImages = (urls: string[]) => {
    setImages((prev) => Array.from(new Set([...prev, ...urls])));
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Additional information handlers
  const handleAddInfo = () => {
    const trimmed = infoInput.trim();

    if (!trimmed) return;

    setAdditionalInfo((prev) => [...prev, trimmed]);
    setInfoInput("");
  };

  const handleRemoveInfo = (index: number) => {
    setAdditionalInfo((prev) => prev.filter((_, i) => i !== index));
  };

  // Menu item handlers
  const handleSaveMenuItem = () => {
    const itemName = menuDraft.name.trim();
    const itemDesc = menuDraft.description.trim();
    const itemImage = menuDraft.image?.trim() || null;

    if (!itemName || !itemDesc) {
      setMenuError("Item name and short description are required.");
      return;
    }

    const cleanedItem: MenuItem = {
      name: itemName,
      description: itemDesc,
      category: menuDraft.category,
      image: itemImage,
    };

    if (editingMenuIndex !== null) {
      setMenuItems((prev) =>
        prev.map((item, i) => (i === editingMenuIndex ? cleanedItem : item)),
      );

      setEditingMenuIndex(null);
    } else {
      setMenuItems((prev) => [...prev, cleanedItem]);
    }

    setMenuDraft(EMPTY_MENU_ITEM);
    setMenuError(null);
  };

  const handleEditMenuItem = (index: number) => {
    const target = menuItems[index];

    setMenuDraft({
      name: target.name,
      description: target.description,
      category: target.category,
      image: target.image ?? "",
    });

    setEditingMenuIndex(index);
    setMenuError(null);
  };

  const handleDeleteMenuItem = (index: number) => {
    setMenuItems((prev) => prev.filter((_, i) => i !== index));

    if (editingMenuIndex === index) {
      setEditingMenuIndex(null);
      setMenuDraft(EMPTY_MENU_ITEM);
    }
  };

  const handleCancelMenuEdit = () => {
    setEditingMenuIndex(null);
    setMenuDraft(EMPTY_MENU_ITEM);
    setMenuError(null);
  };

  // Form submission
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (isUploading) {
      setFormError("Please wait until image upload finishes.");
      return;
    }

    if (!email) {
      setFormError("Manager email is required.");
      return;
    }

    const finalInfo = infoInput.trim()
      ? [...additionalInfo, infoInput.trim()]
      : additionalInfo;

    if (!name.trim() || !description.trim()) {
      setFormError("Package name and description are required.");
      return;
    }

    if (images.length === 0) {
      setFormError("Please upload at least one package image.");
      return;
    }

    const parsedPrice = Number(pricePerPerson);
    const parsedMin = Number(minGuests);
    const parsedMax = maxGuests.trim() ? Number(maxGuests) : null;

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError("Price per person must be greater than 0.");
      return;
    }

    if (!Number.isFinite(parsedMin) || parsedMin < 1) {
      setFormError("Minimum guest count must be at least 1.");
      return;
    }

    if (
      parsedMax !== null &&
      (!Number.isFinite(parsedMax) || parsedMax < parsedMin)
    ) {
      setFormError("Maximum guests cannot be less than minimum guests.");
      return;
    }

    if (menuItems.length === 0) {
      setFormError("Please add at least one menu item to this package.");
      return;
    }

    const payload: CreatePackagePayload = {
      email,
      name: name.trim(),
      shortDescription:
        shortDescription.trim() || description.trim().slice(0, 140),
      description: description.trim(),
      category,
      pricePerPerson: parsedPrice,
      minGuests: parsedMin,
      maxGuests: parsedMax,
      images,
      menuItems,
      additionalInfo: finalInfo,
      currency: "BDT",
      isActive: true,
    };

    try {
      setSubmitting(true);

      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_URL}/packages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to create package.");
      }

      resetForm();
      onOpenChange(false);
      await onSuccess();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitting && !isUploading) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#E9DFD1] bg-[#FFFCF7] p-0 sm:max-w-3xl">
        <DialogHeader className="border-b border-[#E9DFD1] bg-[#F7F5EF] px-6 py-5">
          <DialogTitle className="font-serif text-2xl font-bold text-[#302821]">
            Create Catering Package
          </DialogTitle>

          <DialogDescription className="text-sm text-[#6F655B]">
            Add package pricing, guest limits, photos, and included menu items.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {formError && (
            <div className="rounded-xl border border-[#B5472E]/30 bg-[#B5472E]/10 px-4 py-3 text-sm text-[#8F3520]">
              {formError}
            </div>
          )}

          <PackageBasicDetails
            name={name}
            setName={setName}
            category={category}
            setCategory={setCategory}
            shortDescription={shortDescription}
            setShortDescription={setShortDescription}
            description={description}
            setDescription={setDescription}
            pricePerPerson={pricePerPerson}
            setPricePerPerson={setPricePerPerson}
            minGuests={minGuests}
            setMinGuests={setMinGuests}
            maxGuests={maxGuests}
            setMaxGuests={setMaxGuests}
          />

          <PackageImages
            images={images}
            onAddUploadedImages={handleAddUploadedImages}
            onRemoveImage={handleRemoveImage}
            onUploadingChange={setUploadingPackageImages}
          />

          <PackageMenuItems
            menuItems={menuItems}
            menuDraft={menuDraft}
            setMenuDraft={setMenuDraft}
            editingMenuIndex={editingMenuIndex}
            menuError={menuError}
            onSave={handleSaveMenuItem}
            onEdit={handleEditMenuItem}
            onDelete={handleDeleteMenuItem}
            onCancelEdit={handleCancelMenuEdit}
            onUploadingChange={setUploadingMenuImage}
          />

          <PackageAdditionalInfo
            infoInput={infoInput}
            setInfoInput={setInfoInput}
            additionalInfo={additionalInfo}
            onAdd={handleAddInfo}
            onRemove={handleRemoveInfo}
          />

          <DialogFooter className="gap-2 border-t border-[#E9DFD1] pt-5">
            <Button
              type="button"
              variant="outline"
              disabled={submitting || isUploading}
              onClick={() => onOpenChange(false)}
              className="h-11 rounded-xl border-[#E9DFD1] bg-white px-5 text-[#44382E]"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={submitting || isUploading}
              className="h-11 rounded-xl bg-[#B77945] px-6 font-semibold text-white hover:bg-[#98663A]"
            >
              {submitting && (
                <Loader2 size={16} className="mr-2 animate-spin" />
              )}
              Save Package
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
