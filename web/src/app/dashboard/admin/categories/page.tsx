"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Search, Trash2, Utensils } from "lucide-react";
import CategoryFormModal from "@/components/dashboard/admin/categories/CategoryFormModal";
import CategoryDeleteDialog from "@/components/dashboard/admin/categories/CategoryDeleteDialog";
import {
  API_BASE,
  iconMap,
  type CategoryItem,
  type CategoryPayload,
} from "@/components/dashboard/admin/categories/category.constants";
import { getAuthHeaders } from "@/lib/auth-client";

export default function ManageCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const [deletingCategory, setDeletingCategory] = useState<CategoryItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const reloadCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/categories`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load categories");
      }
      setCategories(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load categories",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      try {
        const res = await fetch(`${API_BASE}/categories`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load categories");
        }
        if (active) {
          setCategories(Array.isArray(json?.data) ? json.data : []);
        }
      } catch (err) {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error ? err.message : "Failed to load categories",
          });
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q),
    );
  }, [categories, searchQuery]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category: CategoryItem) => {
    setEditingCategory(category);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (payload: CategoryPayload) => {
    setIsSubmitting(true);
    setModalError(null);
    setNotice(null);

    try {
      const url = editingCategory
        ? `${API_BASE}/categories/${editingCategory._id}`
        : `${API_BASE}/categories`;
      const method = editingCategory ? "PATCH" : "POST";

      const authHeaders = await getAuthHeaders();
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        setModalError(json?.message || "Could not save category.");
        return;
      }

      setIsModalOpen(false);
      setNotice({
        type: "success",
        text: editingCategory
          ? `Updated "${payload.name}" successfully.`
          : `Created "${payload.name}" successfully.`,
      });
      await reloadCategories();
    } catch {
      setModalError("Network error while saving category.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;

    setIsDeleting(true);
    setDeleteError(null);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(
        `${API_BASE}/categories/${deletingCategory._id}`,
        {
          method: "DELETE",
          headers: { ...authHeaders },
        },
      );

      const json = await res.json();

      if (!res.ok) {
        setDeleteError(json?.message || "Could not delete category.");
        return;
      }

      const removedName = deletingCategory.name;
      setDeletingCategory(null);
      setNotice({
        type: "success",
        text: `Deleted "${removedName}" successfully.`,
      });
      await reloadCategories();
    } catch {
      setDeleteError("Network error while deleting category.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            Manage Catering Categories
          </h1>
          <p className="mt-1 text-sm text-[#6F655B]">
            Create, edit, and organize categories used across packages and the
            homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B77945] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#98663A]"
        >
          <Plus size={16} />
          Add Category
        </button>
      </div>

      {/* Feedback Banner */}
      {notice && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6F655B]"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search categories by name or description..."
          className="w-full rounded-xl border border-[#E9DFD1] bg-[#FFFCF7] py-2.5 pl-10 pr-4 text-sm text-[#302821] outline-none transition focus:border-[#B77945]"
        />
      </div>

      {/* Content */}
      <div className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-[#EFE8DB]"
              />
            ))}
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-serif text-lg font-semibold text-[#302821]">
              No categories found
            </p>
            <p className="mt-1 text-sm text-[#6F655B]">
              {searchQuery
                ? "Try a different search keyword."
                : "Click Add Category to create your first catering category."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFE8DB] bg-[#F5EBDD]/60 text-xs uppercase tracking-wider text-[#6F655B]">
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Description</th>
                  <th className="px-5 py-3.5 font-semibold">Icon</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DB]">
                {filteredCategories.map((cat) => {
                  const Icon = (cat.icon && iconMap[cat.icon]) || Utensils;
                  return (
                    <tr
                      key={cat._id}
                      className="transition hover:bg-[#F5EBDD]/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E9DFD1] bg-[#F5EBDD]">
                            <Image
                              src={cat.image}
                              alt={cat.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                          <span className="font-serif text-base font-bold text-[#302821]">
                            {cat.name}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-md px-5 py-4 text-[#6F655B]">
                        {cat.description}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#B77945]/15 text-[#B77945]">
                          <Icon size={17} strokeWidth={1.8} />
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(cat)}
                            aria-label={`Edit ${cat.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5C3AC] px-3 py-1.5 text-xs font-semibold text-[#302821] transition hover:bg-[#EFE8DB]"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setDeletingCategory(cat);
                            }}
                            aria-label={`Delete ${cat.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <CategoryFormModal
        isOpen={isModalOpen}
        editingCategory={editingCategory}
        isSubmitting={isSubmitting}
        serverError={modalError}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveCategory}
      />

      {/* Delete Confirmation Dialog */}
      <CategoryDeleteDialog
        category={deletingCategory}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
