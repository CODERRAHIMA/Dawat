"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  Building2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadImageToImgBB } from "@/lib/upload-image";
import type {
  BusinessProfilePayload,
  ManagerBusinessProfile,
} from "./profile.constants";

interface BusinessProfileFormProps {
  initialProfile: ManagerBusinessProfile | null;
  defaultEmail: string;
  isSaving: boolean;
  onSave: (payload: BusinessProfilePayload) => Promise<void>;
}

export default function BusinessProfileForm({
  initialProfile,
  defaultEmail,
  isSaving,
  onSave,
}: BusinessProfileFormProps) {
  const [businessName, setBusinessName] = useState(
    initialProfile?.businessName ?? "",
  );
  const [description, setDescription] = useState(
    initialProfile?.description ?? "",
  );
  const [phone, setPhone] = useState(initialProfile?.phone ?? "");
  const [email, setEmail] = useState(initialProfile?.email ?? defaultEmail);
  const [address, setAddress] = useState(initialProfile?.address ?? "");
  const [logo, setLogo] = useState(initialProfile?.logo ?? "");
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);
    setIsUploading(true);
    try {
      const uploadedUrl = await uploadImageToImgBB(file);
      if (!uploadedUrl) {
        throw new Error("Upload failed");
      }
      setLogo(uploadedUrl);
    } catch {
      setFormError("Could not upload logo. Please try again.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !businessName.trim() ||
      !description.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !address.trim()
    ) {
      setFormError(
        "Business name, description, phone, email, and address are required.",
      );
      return;
    }

    await onSave({
      businessName: businessName.trim(),
      description: description.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      logo: logo.trim() || null,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5 sm:p-7"
    >
      <div className="border-b border-[#EFE8DB] pb-4">
        <h2 className="font-serif text-xl font-bold text-[#302821]">
          Business Information
        </h2>
        <p className="mt-1 text-xs text-[#6F655B]">
          Manage your catering business details shown to customers and admins.
        </p>
      </div>

      {formError && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      <div className="grid gap-6 py-7 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        {/* Left: Business Logo & Upload */}
        <div className="flex h-fit flex-col items-center rounded-2xl border border-[#EFE8DB] bg-[#F5EBDD]/45 p-5 text-center">
          <div className="relative h-28 w-28 overflow-hidden rounded-2xl border-4 border-white bg-[#F5EBDD] shadow-md">
            <Image
              src={logo.trim() || "/defaultProfile.jpg"}
              alt={businessName || "Business logo"}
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
                  Upload Logo
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                disabled={isUploading || isSaving}
                className="sr-only"
              />
            </label>

            {logo.trim() && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setLogo("")}
                disabled={isUploading || isSaving}
                className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </Button>
            )}
          </div>
        </div>

        {/* Right: Business Inputs */}
        <div className="flex-1 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="biz-name" className="flex items-center gap-2 text-[#302821]">
                <Building2 className="h-4 w-4 text-[#B77945]" />
                Business Name
              </Label>
              <Input
                id="biz-name"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Royal Shahi Catering"
                className="h-12 rounded-xl border-[#D5C3AC] bg-white text-base text-[#302821] focus-visible:ring-[#B77945]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="biz-email" className="flex items-center gap-2 text-[#302821]">
                <Mail className="h-4 w-4 text-[#B77945]" />
                Business Email
              </Label>
              <Input
                id="biz-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@yourcatering.com"
                className="h-12 rounded-xl border-[#D5C3AC] bg-white text-base text-[#302821] focus-visible:ring-[#B77945]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="biz-phone" className="flex items-center gap-2 text-[#302821]">
                <Phone className="h-4 w-4 text-[#B77945]" />
                Phone Number
              </Label>
              <Input
                id="biz-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="h-12 rounded-xl border-[#D5C3AC] bg-white text-base text-[#302821] focus-visible:ring-[#B77945]"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="biz-address" className="flex items-center gap-2 text-[#302821]">
                <MapPin className="h-4 w-4 text-[#B77945]" />
                Kitchen / Office Address
              </Label>
              <Input
                id="biz-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Zindabazar, Sylhet"
                className="h-12 rounded-xl border-[#D5C3AC] bg-white text-base text-[#302821] focus-visible:ring-[#B77945]"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="biz-description" className="text-[#302821]">
                Business Description
              </Label>
              <Textarea
                id="biz-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your specialty cuisines, event capacity, and service style..."
                className="min-h-28 rounded-xl border-[#D5C3AC] bg-white text-base text-[#302821] focus-visible:ring-[#B77945]"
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
              {initialProfile ? "Save Business Info" : "Create Business Profile"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
