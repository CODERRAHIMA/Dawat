"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadImageToImgBB } from "@/lib/upload-image";

export interface PersonalInfoPayload {
  name: string;
  image: string;
  phone: string;
  address: string;
}

interface PersonalInfoFormProps {
  initialName: string;
  email: string;
  initialImage?: string | null;
  initialPhone?: string;
  initialAddress?: string;
  isSaving: boolean;
  onSave: (payload: PersonalInfoPayload) => Promise<void>;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
}

export default function PersonalInfoForm({
  initialName,
  email,
  initialImage,
  initialPhone = "",
  initialAddress = "",
  isSaving,
  onSave,
  heading,
  subheading,
  submitLabel,
}: PersonalInfoFormProps) {
  const [name, setName] = useState(initialName);
  const [image, setImage] = useState(initialImage || "/defaultProfile.jpg");
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState(initialAddress);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);
    setIsUploading(true);
    try {
      const uploadedUrl = await uploadImageToImgBB(file);
      if (!uploadedUrl) {
        throw new Error("Upload failed");
      }
      setImage(uploadedUrl);
    } catch {
      setFormError("Could not upload profile photo. Please try again.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Full name is required.");
      return;
    }

    await onSave({
      name: name.trim(),
      image: image.trim() || "/defaultProfile.jpg",
      phone: phone.trim(),
      address: address.trim(),
    });
  };

  const hasCustomImage =
    image.trim() !== "" && image !== "/defaultProfile.jpg";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5 sm:p-7"
    >
      <div className="border-b border-[#EFE8DB] pb-4">
        <h2 className="font-serif text-xl font-bold text-[#302821]">
          {heading ?? "Manager Information"}
        </h2>
        <p className="mt-1 text-xs text-[#6F655B]">
          {subheading ?? "Update your personal account name and profile photo."}
        </p>
      </div>

      {formError && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        {/* Left: Avatar & Upload */}
        <div className="flex h-fit flex-col items-center rounded-2xl border border-[#EFE8DB] bg-[#F5EBDD]/45 p-5 text-center">
          <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-[#F5EBDD] shadow-md">
            <Image
              src={image || "/defaultProfile.jpg"}
              alt={name || "Profile avatar"}
              fill
              sizes="112px"
              className="object-cover"
            />
          </div>

          <div className="mt-4 flex w-full flex-col gap-2">
            <label
              className={`inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#D5C3AC] bg-white px-3 text-sm font-medium text-[#302821] transition hover:bg-[#EFE8DB] ${
                isUploading || isSaving ? "pointer-events-none opacity-50" : ""
              }`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload Photo
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={isUploading || isSaving}
                className="sr-only"
              />
            </label>

            {hasCustomImage && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setImage("/defaultProfile.jpg")}
                disabled={isUploading || isSaving}
                className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </Button>
            )}
          </div>
        </div>

        {/* Right: Account & Contact Fields */}
        <div className="flex-1 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="profile-full-name"
                className="flex items-center gap-2 text-[#302821]"
              >
                <UserRound className="h-4 w-4 text-[#B77945]" />
                Full Name
              </Label>
              <Input
                id="profile-full-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="h-12 rounded-xl border-[#D5C3AC] bg-white text-base text-[#302821] focus-visible:ring-[#B77945]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="profile-account-email"
                className="flex items-center gap-2 text-[#302821]"
              >
                <Mail className="h-4 w-4 text-[#B77945]" />
                Account Email
              </Label>
              <Input
                id="profile-account-email"
                type="email"
                value={email}
                readOnly
                disabled
                className="h-12 rounded-xl border-[#E9DFD1] bg-[#EFE8DB]/60 text-base text-[#6F655B]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="profile-phone"
                className="flex items-center gap-2 text-[#302821]"
              >
                <Phone className="h-4 w-4 text-[#B77945]" />
                Phone Number
              </Label>
              <Input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="h-12 rounded-xl border-[#D5C3AC] bg-white text-base text-[#302821] focus-visible:ring-[#B77945]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="profile-address"
                className="flex items-center gap-2 text-[#302821]"
              >
                <MapPin className="h-4 w-4 text-[#B77945]" />
                Address
              </Label>
              <Input
                id="profile-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Zindabazar, Sylhet"
                className="h-12 rounded-xl border-[#D5C3AC] bg-white text-base text-[#302821] focus-visible:ring-[#B77945]"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-[#EFE8DB] pt-5">
            <Button
              type="submit"
              disabled={isSaving || isUploading}
              className="h-11 bg-[#B77945] px-5 text-white hover:bg-[#98663A]"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {submitLabel ?? "Save Manager Info"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
