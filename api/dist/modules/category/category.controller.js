import { isValidObjectId } from "mongoose";
import { CategoryService } from "./category.service.js";
const getAllCategories = async (_req, res) => {
    try {
        const result = await CategoryService.getAllCategories();
        res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        res.status(500).json({ success: false, message: "Failed to load categories" });
    }
};
const createCategory = async (req, res) => {
    try {
        const { name, description, image, icon } = req.body;
        if (!name?.trim() || !description?.trim() || !image?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, description, and image are required.",
            });
        }
        const result = await CategoryService.createCategory({
            name: name.trim(),
            description: description.trim(),
            image: image.trim(),
            icon: icon?.trim() || "utensils",
        });
        return res.status(201).json({ success: true, data: result });
    }
    catch (err) {
        if (err?.message === "CATEGORY_EXISTS" || err?.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Category with this name already exists.",
            });
        }
        return res.status(500).json({ success: false, message: "Failed to create category" });
    }
};
const updateCategory = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id || !isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Valid category ID is required.",
            });
        }
        const result = await CategoryService.updateCategory(id, req.body);
        if (!result) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }
        return res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Category with this name already exists.",
            });
        }
        return res.status(500).json({ success: false, message: "Failed to update category" });
    }
};
const deleteCategory = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id || !isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Valid category ID is required.",
            });
        }
        const result = await CategoryService.deleteCategory(id);
        if (!result) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }
        return res.status(200).json({ success: true, data: result });
    }
    catch (err) {
        if (err?.message === "CATEGORY_IN_USE") {
            return res.status(400).json({
                success: false,
                message: "Cannot delete a category that is used by existing packages.",
            });
        }
        return res.status(500).json({ success: false, message: "Failed to delete category" });
    }
};
export const CategoryController = {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory,
};
