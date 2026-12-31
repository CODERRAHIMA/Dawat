"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/upload-image";
import MotionReveal from "@/components/utils/MotionReveal";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

type ExistingRequest = {
  businessName: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  logo?: string | null;
  approvalStatus?: "PENDING" | "APPROVED" | "REJECTED";
};

const STATUS_STYLE = {
  PENDING: "border-[#E9DFD1] bg-[#FDF0DD] text-[#8F5A2C]",
  APPROVED: "border-emerald-200 bg-[#E8F0E5] text-[#557A48]",
  REJECTED: "border-red-200 bg-red-50 text-red-700",
} as const;

export default function ContactPage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const user = session?.user;
  const userId = user?.id ?? "";
  const userRole = String(
    (user as { role?: string } | undefined)?.role ?? "CUSTOMER",
  )
    .trim()
    .toUpperCase();

  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState("");

  const [existing, setExisting] = useState<ExistingRequest | null>(null);
  const [isLoadingExisting, setIsLoadingExisting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);

  useEffect(() => {
    if (isSessionPending || !userId) return;
    let active = true;

    const loadExisting = async () => {
      setIsLoadingExisting(true);
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/businesses/manager/${userId}`, {
          headers: { ...authHeaders },
          cache: "no-store",
        });
        const json = await res.json();
        if (!active || !res.ok || !json?.data) return;

        const data = json.data as ExistingRequest;
        setExisting(data);
      } catch {
        // Ignore lookup failure so the form stays usable
      } finally {
        if (active) setIsLoadingExisting(false);
      }
    };

    void loadExisting();
    return () => {
      active = false;
    };
  }, [isSessionPending, userId, user?.email]);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || isUploading) return;

    setErrorText(null);
    setIsUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setLogo(url);
    } catch (err) {
      setErrorText(
        err instanceof Error ? err.message : "Could not upload business logo.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setSuccessText(null);

    if (!userId) {
      setErrorText("Please sign in first to submit a manager request.");
      return;
    }

    if (
      !businessName.trim() ||
      !description.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !address.trim()
    ) {
      setErrorText(
        "Business name, email, phone, address, and description are required.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/businesses/manager/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          businessName: businessName.trim(),
          description: description.trim(),
          phone: phone.trim(),
          email: email.trim().toLowerCase(),

          address: address.trim(),
          logo: logo.trim() || null,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorText(
          json?.message || "Could not submit your manager approval request.",
        );
        return;
      }

      setExisting(json.data);
      setSuccessText(
        "Your catering business request has been submitted for admin approval.",
      );
    } catch {
      setErrorText("Network error while submitting your request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const approvalStatus = existing?.approvalStatus;

  return (
    <div className="w-full bg-[#FFFCF7] text-[#302821]">
      {/* Header */}
      <MotionReveal>
      <section className="relative mt-22 overflow-hidden border-b border-[#E9DFD1] px-4 py-16 sm:px-6 lg:py-24">
        <img
          src="/contact-bannar.jpg"
          alt="Dawat catering service banner"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#1B130E]/60 via-[#1F150F]/52 to-[#1B130E]/40"
        />

        <div className="relative z-10 mx-auto max-w-6xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#E6B98A] uppercase">
            Contact &amp; Partner With Us
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#FFFCF7] sm:text-5xl">
            Get in Touch or Apply as a Catering Manager
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F3E9DC]/90 sm:text-base">
            Every account joins Dawat as a customer by default. If you run a
            catering service in Sylhet or anywhere in Bangladesh, share your
            business details below to request manager approval.
          </p>
        </div>
      </section>
      </MotionReveal>

      {/* Content + Manager Application Form */}
      <MotionReveal>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-5 lg:py-16">
        {/* Left: Contact Info */}
        <aside className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl border border-[#E9DFD1] bg-white p-6 shadow-[0_8px_28px_rgba(48,40,33,0.04)]">
            <h2 className="font-serif text-xl font-bold text-[#302821]">
              Dawat Support Desk
            </h2>
            <p className="mt-1.5 text-sm text-[#6F655B]">
              Questions about bookings, menu packages, or partner onboarding?
              Reach our team directly.
            </p>

            <div className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#B77945]">
                  <MapPin size={17} />
                </span>
                <div>
                  <p className="font-semibold text-[#302821]">Office</p>
                  <p className="text-xs text-[#6F655B]">
                    Zindabazar, Sylhet 3100, Bangladesh
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#B77945]">
                  <Mail size={17} />
                </span>
                <div>
                  <p className="font-semibold text-[#302821]">Email</p>
                  <p className="text-xs text-[#6F655B]">support@dawat.com.bd</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#B77945]">
                  <Phone size={17} />
                </span>
                <div>
                  <p className="font-semibold text-[#302821]">Phone</p>
                  <p className="text-xs text-[#6F655B]">+880 1700-000000</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#B77945]">
                  <Clock size={17} />
                </span>
                <div>
                  <p className="font-semibold text-[#302821]">Support Hours</p>
                  <p className="text-xs text-[#6F655B]">
                    Saturday – Thursday, 10:00 AM – 8:00 PM
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E9DFD1] bg-[#F5EBDD]/55 p-6">
            <h3 className="font-serif text-lg font-bold text-[#302821]">
              How Manager Approval Works
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#6F655B]">
              <li>1. Sign in with your default customer account.</li>
              <li>
                2. Submit your catering business profile and contact info.
              </li>
              <li>3. Our admin team reviews and approves your business.</li>
              <li>4. Once approved, publish packages and manage bookings.</li>
            </ul>
          </div>
        </aside>

        {/* Right: Manager Request Form */}
        <div className="rounded-2xl border border-[#E9DFD1] bg-white p-6 shadow-[0_8px_28px_rgba(48,40,33,0.04)] sm:p-8 lg:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE8DB] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#B77945]">
                <Building2 size={18} />
              </span>
              <div>
                <h2 className="font-serif text-xl font-bold text-[#302821]">
                  Request Manager Approval
                </h2>
                <p className="text-xs text-[#6F655B]">
                  Submit your catering business information for admin review.
                </p>
              </div>
            </div>

            {approvalStatus && (
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLE[approvalStatus]}`}
              >
                Status: {approvalStatus}
              </span>
            )}
          </div>

          {isSessionPending || isLoadingExisting ? (
            <div className="mt-6 h-64 animate-pulse rounded-2xl bg-[#EFE8DB]/60" />
          ) : !userId ? (
            <div className="mt-6 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-6 text-center">
              <h3 className="font-serif text-lg font-bold text-[#302821]">
                Sign in to apply as a Manager
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#6F655B]">
                Create a free account or sign in first so we can link your
                catering business approval request to your profile.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/login?callbackUrl=%2Fcontact"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#B77945] px-5 text-xs font-semibold text-white transition hover:bg-[#98663A]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-[#D5C3AC] bg-white px-5 text-xs font-semibold text-[#302821] transition hover:bg-[#F5EBDD]"
                >
                  Create Account
                </Link>
              </div>
            </div>
          ) : userRole === "MANAGER" || userRole === "ADMIN" ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-[#E8F0E5]/60 p-6 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-[#557A48]" />
              <h3 className="mt-3 font-serif text-lg font-bold text-[#302821]">
                Your account already has {userRole} access
              </h3>
              <p className="mt-1 text-xs text-[#6F655B]">
                You can update your catering business details anytime from your
                dashboard.
              </p>
              <Link
                href="/dashboard/manager/overview"
                className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-[#302821] px-5 text-xs font-semibold text-white transition hover:bg-[#B77945]"
              >
                Open Dashboard
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {errorText && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                  {errorText}
                </div>
              )}

              {successText && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{successText}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="req-biz-name" className="text-[#302821]">
                    Business Name *
                  </Label>
                  <Input
                    id="req-biz-name"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Royal Shahi Catering"
                    className="h-11 rounded-xl border-[#E9DFD1] bg-[#FFFCF7] text-[#302821]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="req-biz-email" className="text-[#302821]">
                    Business Email *
                  </Label>
                  <Input
                    id="req-biz-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@yourcatering.com"
                    className="h-11 rounded-xl border-[#E9DFD1] bg-[#FFFCF7] text-[#302821]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="req-biz-phone" className="text-[#302821]">
                    Contact Phone *
                  </Label>
                  <Input
                    id="req-biz-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="h-11 rounded-xl border-[#E9DFD1] bg-[#FFFCF7] text-[#302821]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="req-biz-address" className="text-[#302821]">
                    Kitchen / Office Address *
                  </Label>
                  <Input
                    id="req-biz-address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Amberkhana, Sylhet"
                    className="h-11 rounded-xl border-[#E9DFD1] bg-[#FFFCF7] text-[#302821]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="req-biz-desc" className="text-[#302821]">
                  Business Description &amp; Specialties *
                </Label>
                <Textarea
                  id="req-biz-desc"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell us about your signature dishes, guest capacity, and catering experience..."
                  className="rounded-xl border-[#E9DFD1] bg-[#FFFCF7] text-[#302821]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="req-biz-logo" className="text-[#302821]">
                  Business Logo (Optional)
                </Label>
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="req-biz-logo"
                    className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#D5C3AC] bg-[#FFFCF7] px-4 text-xs font-semibold text-[#302821] transition hover:bg-[#F5EBDD] ${
                      isUploading || isSubmitting
                        ? "pointer-events-none opacity-50"
                        : ""
                    }`}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#B77945]" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 text-[#B77945]" />
                        {logo ? "Change Logo" : "Upload Logo"}
                      </>
                    )}
                  </label>
                  <input
                    id="req-biz-logo"
                    type="file"
                    accept="image/*"
                    disabled={isUploading || isSubmitting}
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                  {logo && (
                    <span className="text-xs font-medium text-[#557A48]">
                      Logo uploaded
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-end border-t border-[#EFE8DB] pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || isUploading}
                  className="h-11 rounded-xl bg-[#B77945] px-6 font-semibold text-white hover:bg-[#98663A]"
                >
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  {existing
                    ? "Update Approval Request"
                    : "Submit Manager Request"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>
      </MotionReveal>
    </div>
  );
}
