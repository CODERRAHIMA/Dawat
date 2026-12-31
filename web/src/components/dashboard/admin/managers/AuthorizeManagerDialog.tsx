"use client";

import { useState, type FormEvent } from "react";
import { Loader2, UserPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_BASE } from "./manager.constants";
import { getAuthHeaders } from "@/lib/auth-client";

interface AuthorizeManagerDialogProps {
  open: boolean;
  onClose: () => void;
  onAuthorized: (businessName: string) => Promise<void>;
}

export default function AuthorizeManagerDialog({
  open,
  onClose,
  onAuthorized,
}: AuthorizeManagerDialogProps) {
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (!businessName.trim() || !email.trim()) {
      setErrorText("Business name and manager email are required.");
      return;
    }

    setIsSaving(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/businesses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          businessName: businessName.trim(),
          email: email.trim().toLowerCase(),
          address: address.trim(),
          approvalStatus: "APPROVED",
          isActive: true,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setErrorText(json?.message || "Could not authorize manager.");
        return;
      }

      const savedName = businessName.trim();
      setBusinessName("");
      setEmail("");
      setAddress("");
      await onAuthorized(savedName);
    } catch {
      setErrorText("Network error while authorizing manager.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSaving) {
          setErrorText(null);
          onClose();
        }
      }}
    >
      <DialogContent className="border-[#E9DFD1] bg-[#FFFCF7] sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-[#B77945]" />
            <DialogTitle className="font-serif text-xl font-bold text-[#302821]">
              Add / Authorize Manager
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-[#6F655B]">
            Register and immediately approve a catering business account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {errorText && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {errorText}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="auth-biz-name" className="text-[#302821]">
              Business Name
            </Label>
            <Input
              id="auth-biz-name"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Royal Sylhet Catering"
              className="border-[#D5C3AC] bg-white text-[#302821]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="auth-biz-email" className="text-[#302821]">
              Manager Email
            </Label>
            <Input
              id="auth-biz-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@example.com"
              className="border-[#D5C3AC] bg-white text-[#302821]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="auth-biz-address" className="text-[#302821]">
              Address (Optional)
            </Label>
            <Input
              id="auth-biz-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Zindabazar, Sylhet"
              className="border-[#D5C3AC] bg-white text-[#302821]"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#EFE8DB] pt-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={onClose}
              className="border-[#D5C3AC] text-[#302821]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-[#B77945] text-white hover:bg-[#98663A]"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Authorize Manager
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
