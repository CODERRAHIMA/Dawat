"use client";

import {
  Pencil,
  Plus,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";

import {
  foodCategoryOptions,
  type MenuItem,
} from "@/lib/package-options";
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
}: Props) {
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
            <select
              id="menu-cat"
              value={menuDraft.category}
              onChange={(e) =>
                setMenuDraft((prev) => ({
                  ...prev,
                  category: e.target.value,
                }))
              }
              className="h-10 w-full rounded-xl border border-[#E9DFD1] bg-white px-3 text-sm text-[#302821] outline-none focus:border-[#B77945]"
            >
              {foodCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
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
            <Label htmlFor="menu-img" className="text-[#44382E]">
              Item Image URL (Optional)
            </Label>
            <Input
              id="menu-img"
              type="url"
              value={menuDraft.image ?? ""}
              onChange={(e) =>
                setMenuDraft((prev) => ({
                  ...prev,
                  image: e.target.value,
                }))
              }
              placeholder="https://unsplash.com..."
              className="h-10 rounded-xl border-[#E9DFD1] bg-white"
            />
          </div>
        </div>

        {menuError && (
          <p className="text-xs font-medium text-[#B5472E]">
            {menuError}
          </p>
        )}

        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            onClick={onSave}
            className="h-9 gap-1.5 rounded-xl bg-[#302821] px-4 text-xs font-semibold text-white hover:bg-[#44382E]"
          >
            <Plus size={14} />
            {editingMenuIndex !== null
              ? "Update Menu Item"
              : "Add Menu Item"}
          </Button>

          {editingMenuIndex !== null && (
            <Button
              type="button"
              variant="ghost"
              onClick={onCancelEdit}
              className="h-9 rounded-xl text-xs text-[#6F655B]"
            >
              Cancel Edit
            </Button>
          )}
        </div>
      </div>

      {menuItems.length > 0 && (
        <div className="space-y-2.5">
          {menuItems.map((item, index) => (
            <div
              key={`${item.name}-${index}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E9DFD1] bg-white p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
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

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#302821]">
                      {item.name}
                    </p>
                    <span className="rounded-full bg-[#F5EBDD] px-2.5 py-0.5 text-[11px] font-medium text-[#98663A]">
                      {item.category}
                    </span>
                  </div>

                  <p className="mt-0.5 truncate text-xs text-[#6F655B]">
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
