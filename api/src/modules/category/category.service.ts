import Package from "../package/package.model.js";
import { Category, ICategory } from "./category.model.js";

const getAllCategories = async () => {
  return Category.find().sort({ createdAt: 1 }).lean();
};

const createCategory = async (payload: ICategory) => {
  const escaped = payload.name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const exists = await Category.findOne({
    name: { $regex: `^${escaped}$`, $options: "i" },
  });
  if (exists) {
    throw new Error("CATEGORY_EXISTS");
  }
  return Category.create(payload);
};

const updateCategory = async (id: string, payload: Partial<ICategory>) => {
  const existing = await Category.findById(id);
  if (!existing) return null;

  const oldName = existing.name;
  const updated = await Category.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (payload.name && payload.name.trim() !== oldName && updated) {
    await Package.updateMany(
      { category: oldName },
      { $set: { category: updated.name } }
    );
  }

  return updated;
};

const deleteCategory = async (id: string) => {
  const existing = await Category.findById(id);
  if (!existing) return null;

  const usedCount = await Package.countDocuments({ category: existing.name });
  if (usedCount > 0) {
    throw new Error("CATEGORY_IN_USE");
  }

  return Category.findByIdAndDelete(id);
};

export const CategoryService = {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};