"use client";

import { useState } from "react";
import { Loader2, UserCog, X } from "lucide-react";
import {
  ROLE_OPTIONS,
  normalizeRole,
  type PlatformUser,
  type UserRole,
} from "./customer.constants";

interface CustomerRoleDialogProps {
  user: PlatformUser | null;
  isUpdating: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: (nextRole: UserRole) => Promise<void>;
}

interface CustomerRoleFormProps {
  user: PlatformUser;
  isUpdating: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: (nextRole: UserRole) => Promise<void>;
}

function CustomerRoleForm({
  user,
  isUpdating,
  errorMessage,
  onCancel,
  onConfirm,
}: CustomerRoleFormProps) {
  const currentRole = normalizeRole(user.role);
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentRole);

  return (
    <div className="mt-5 space-y-4">
      <div className="rounded-xl border border-[#EFE8DB] bg-[#F5EBDD]/45 px-3.5 py-2.5 text-sm">
        <p className="font-semibold text-[#302821]">{user.name}</p>
        <p className="text-xs text-[#6F655B]">{user.email}</p>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div>
        <span className="mb-2 block text-sm font-medium text-[#302821]">
          Select New Role
        </span>
        <div className="grid grid-cols-3 gap-2">
          {ROLE_OPTIONS.map((option) => {
            const active = selectedRole === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setSelectedRole(option.value)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#B77945] bg-[#B77945] text-white"
                    : "border-[#E9DFD1] bg-white text-[#6F655B] hover:border-[#D5C3AC] hover:text-[#302821]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-[#EFE8DB] pt-4">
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
          onClick={() => void onConfirm(selectedRole)}
          disabled={isUpdating || selectedRole === currentRole}
          className="inline-flex items-center gap-2 rounded-xl bg-[#B77945] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#98663A] disabled:opacity-60"
        >
          {isUpdating && <Loader2 size={15} className="animate-spin" />}
          Save Role
        </button>
      </div>
    </div>
  );
}

export default function CustomerRoleDialog({
  user,
  isUpdating,
  errorMessage,
  onCancel,
  onConfirm,
}: CustomerRoleDialogProps) {
  if (!user) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-role-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#EFE8DB] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5EBDD] text-[#B77945]">
              <UserCog size={18} />
            </div>
            <h2
              id="customer-role-title"
              className="font-serif text-lg font-bold text-[#302821]"
            >
              Change User Role
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isUpdating}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#6F655B] transition hover:bg-[#EFE8DB] hover:text-[#302821]"
          >
            <X size={18} />
          </button>
        </div>

        <CustomerRoleForm
          key={`${user._id}-${normalizeRole(user.role)}`}
          user={user}
          isUpdating={isUpdating}
          errorMessage={errorMessage}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      </div>
    </div>
  );
}
