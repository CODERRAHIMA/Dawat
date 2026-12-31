import mongoose from "mongoose";
import Package from "./package.model.js";
import Business from "../business/business.model.js";
import Booking from "../booking/booking.model.js";
import { Category } from "../category/category.model.js";
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const resolveValidCategory = async (input) => {
    const found = await Category.findOne({
        name: { $regex: `^${escapeRegex(input.trim())}$`, $options: "i" },
    })
        .select("name")
        .lean();
    if (!found) {
        throw Object.assign(new Error("Selected catering category does not exist."), { statusCode: 400 });
    }
    return found.name;
};
// Get all published packages for public view
const getAllPackages = async (query = {}) => {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 9));
    const skip = (page - 1) * limit;
    const filter = {
        status: "PUBLISHED",
        isActive: true,
    };
    if (query.q?.trim()) {
        filter.name = {
            $regex: escapeRegex(query.q.trim()),
            $options: "i",
        };
    }
    if (query.category && query.category !== "all") {
        filter.category = query.category;
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        filter.pricePerPerson = {
            ...(query.minPrice !== undefined && { $gte: query.minPrice }),
            ...(query.maxPrice !== undefined && { $lte: query.maxPrice }),
        };
    }
    const sort = query.sort === "price-asc"
        ? { pricePerPerson: 1, _id: 1 }
        : query.sort === "price-desc"
            ? { pricePerPerson: -1, _id: 1 }
            : { createdAt: -1, _id: -1 };
    const [data, total] = await Promise.all([
        Package.find(filter)
            .select("-description -menuItems -additionalInfo")
            .populate("businessId", "businessName logo address")
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Package.countDocuments(filter),
    ]);
    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(total / limit)),
        },
    };
};
// Get packages for a business manager
const getMyPackages = async (email) => {
    const business = await Business.findOne({
        email: email.toLowerCase().trim(),
    })
        .select("_id")
        .lean();
    if (!business) {
        return [];
    }
    return await Package.find({
        businessId: business._id,
    })
        .populate("businessId", "businessName logo address")
        .sort({ createdAt: -1 })
        .lean();
};
// Get single package by ID
const getPackageById = async (id) => {
    return await Package.findById(id)
        .populate("businessId", "businessName logo address")
        .lean();
};
// Create a new catering package (starts as DRAFT until admin approves)
const createPackage = async (payload) => {
    const email = payload.email?.toLowerCase().trim();
    const name = payload.name?.trim();
    const description = payload.description?.trim();
    const category = payload.category?.trim();
    if (!email) {
        throw Object.assign(new Error("Manager email is required."), {
            statusCode: 400,
        });
    }
    if (!name || !description || !category) {
        throw Object.assign(new Error("Package name, description, and category are required."), { statusCode: 400 });
    }
    const validCategory = await resolveValidCategory(category);
    const pricePerPerson = Number(payload.pricePerPerson);
    const minGuests = Number(payload.minGuests);
    const maxGuests = payload.maxGuests === null || payload.maxGuests === undefined
        ? null
        : Number(payload.maxGuests);
    if (!Number.isFinite(pricePerPerson) || pricePerPerson <= 0) {
        throw Object.assign(new Error("Price per person must be greater than 0."), {
            statusCode: 400,
        });
    }
    if (!Number.isFinite(minGuests) || minGuests < 1) {
        throw Object.assign(new Error("Minimum guest count must be at least 1."), {
            statusCode: 400,
        });
    }
    if (maxGuests !== null &&
        (!Number.isFinite(maxGuests) || maxGuests < minGuests)) {
        throw Object.assign(new Error("Maximum guests cannot be less than minimum guests."), { statusCode: 400 });
    }
    const images = Array.isArray(payload.images)
        ? payload.images.map((url) => url.trim()).filter(Boolean)
        : [];
    if (images.length === 0) {
        throw Object.assign(new Error("At least one package image is required."), {
            statusCode: 400,
        });
    }
    const menuItems = Array.isArray(payload.menuItems)
        ? payload.menuItems.map((item) => ({
            name: item.name?.trim() ?? "",
            description: item.description?.trim() ?? "",
            category: item.category?.trim() ?? "Other",
            image: item.image?.trim() || null,
        }))
        : [];
    if (menuItems.length === 0 ||
        menuItems.some((item) => !item.name || !item.description)) {
        throw Object.assign(new Error("Each menu item must include a name and short description."), { statusCode: 400 });
    }
    const additionalInfo = Array.isArray(payload.additionalInfo)
        ? payload.additionalInfo.map((info) => info.trim()).filter(Boolean)
        : [];
    const business = await Business.findOne({ email }).select("_id").lean();
    if (!business) {
        throw Object.assign(new Error("No catering business found for this manager email."), { statusCode: 404 });
    }
    return await Package.create({
        businessId: business._id,
        name,
        shortDescription: payload.shortDescription?.trim() || description.slice(0, 140),
        description,
        category: validCategory,
        pricePerPerson,
        minGuests,
        maxGuests,
        images,
        menuItems,
        additionalInfo,
        currency: payload.currency?.trim() || "BDT",
        status: "DRAFT",
        isActive: payload.isActive ?? true,
    });
};
// Update an existing catering package (including menuItems add/edit/remove)
const updatePackage = async (id, payload) => {
    const email = payload.email?.toLowerCase().trim();
    if (!email) {
        throw Object.assign(new Error("Manager email is required."), {
            statusCode: 400,
        });
    }
    const business = await Business.findOne({ email }).select("_id").lean();
    if (!business) {
        throw Object.assign(new Error("No catering business found for this manager email."), { statusCode: 404 });
    }
    const existing = await Package.findOne({
        _id: id,
        businessId: business._id,
    });
    if (!existing) {
        throw Object.assign(new Error("Package not found."), {
            statusCode: 404,
        });
    }
    const name = payload.name !== undefined ? payload.name.trim() : existing.name;
    const description = payload.description !== undefined
        ? payload.description.trim()
        : existing.description;
    const category = payload.category !== undefined
        ? payload.category.trim()
        : existing.category;
    if (!name || !description || !category) {
        throw Object.assign(new Error("Package name, description, and category are required."), { statusCode: 400 });
    }
    const validCategory = payload.category !== undefined
        ? await resolveValidCategory(category)
        : existing.category;
    const pricePerPerson = payload.pricePerPerson !== undefined
        ? Number(payload.pricePerPerson)
        : existing.pricePerPerson;
    const minGuests = payload.minGuests !== undefined
        ? Number(payload.minGuests)
        : existing.minGuests;
    const maxGuests = payload.maxGuests === undefined
        ? existing.maxGuests
        : payload.maxGuests === null
            ? null
            : Number(payload.maxGuests);
    if (!Number.isFinite(pricePerPerson) || pricePerPerson <= 0) {
        throw Object.assign(new Error("Price per person must be greater than 0."), {
            statusCode: 400,
        });
    }
    if (!Number.isFinite(minGuests) || minGuests < 1) {
        throw Object.assign(new Error("Minimum guest count must be at least 1."), {
            statusCode: 400,
        });
    }
    if (maxGuests !== null &&
        (!Number.isFinite(maxGuests) || maxGuests < minGuests)) {
        throw Object.assign(new Error("Maximum guests cannot be less than minimum guests."), { statusCode: 400 });
    }
    const images = payload.images !== undefined
        ? Array.isArray(payload.images)
            ? payload.images.map((url) => url.trim()).filter(Boolean)
            : []
        : existing.images;
    if (images.length === 0) {
        throw Object.assign(new Error("At least one package image is required."), {
            statusCode: 400,
        });
    }
    const menuItems = payload.menuItems !== undefined
        ? Array.isArray(payload.menuItems)
            ? payload.menuItems.map((item) => ({
                name: item.name?.trim() ?? "",
                description: item.description?.trim() ?? "",
                category: item.category?.trim() ?? "Other",
                image: item.image?.trim() || null,
            }))
            : []
        : existing.menuItems;
    if (menuItems.length === 0 ||
        menuItems.some((item) => !item.name || !item.description)) {
        throw Object.assign(new Error("Each menu item must include a name and short description."), { statusCode: 400 });
    }
    const additionalInfo = payload.additionalInfo !== undefined
        ? Array.isArray(payload.additionalInfo)
            ? payload.additionalInfo.map((info) => info.trim()).filter(Boolean)
            : []
        : existing.additionalInfo;
    existing.name = name;
    existing.shortDescription =
        payload.shortDescription !== undefined
            ? payload.shortDescription.trim() || description.slice(0, 140)
            : existing.shortDescription;
    existing.description = description;
    existing.category = validCategory;
    existing.pricePerPerson = pricePerPerson;
    existing.minGuests = minGuests;
    existing.maxGuests = maxGuests;
    existing.images = images;
    existing.set("menuItems", menuItems);
    existing.additionalInfo = additionalInfo;
    if (payload.isActive !== undefined) {
        existing.isActive = Boolean(payload.isActive);
    }
    await existing.save();
    return existing;
};
// Delete a catering package belonging to the manager
const deletePackage = async (id, email) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw Object.assign(new Error("Invalid package ID."), {
            statusCode: 400,
        });
    }
    const normalizedEmail = email.toLowerCase().trim();
    const business = await Business.findOne({ email: normalizedEmail })
        .select("_id")
        .lean();
    if (!business) {
        throw Object.assign(new Error("No catering business found for this manager email."), { statusCode: 404 });
    }
    const existing = await Package.findOne({
        _id: id,
        businessId: business._id,
    });
    if (!existing) {
        throw Object.assign(new Error("Package not found."), {
            statusCode: 404,
        });
    }
    const linkedBookings = await Booking.countDocuments({ packageId: id });
    if (linkedBookings > 0) {
        throw Object.assign(new Error("Cannot delete a package that has existing bookings. Mark it unavailable instead."), { statusCode: 400 });
    }
    await existing.deleteOne();
    return existing.toObject();
};
// Admin: get all packages across every manager (published, hidden, and draft)
const getAdminAllPackages = async () => {
    return await Package.find({})
        .populate("businessId", "businessName email logo address")
        .sort({ createdAt: -1 })
        .lean();
};
// Admin: update package visibility (isActive) and/or publish status (DRAFT | PUBLISHED)
const updatePackageVisibility = async (id, payload) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw Object.assign(new Error("Invalid package ID."), {
            statusCode: 400,
        });
    }
    const updateFields = {};
    if (payload.isActive !== undefined) {
        if (typeof payload.isActive !== "boolean") {
            throw Object.assign(new Error("isActive must be a boolean."), {
                statusCode: 400,
            });
        }
        updateFields.isActive = payload.isActive;
    }
    if (payload.status !== undefined) {
        if (payload.status !== "DRAFT" && payload.status !== "PUBLISHED") {
            throw Object.assign(new Error("status must be DRAFT or PUBLISHED."), { statusCode: 400 });
        }
        updateFields.status = payload.status;
    }
    if (Object.keys(updateFields).length === 0) {
        throw Object.assign(new Error("Provide isActive or status to update."), { statusCode: 400 });
    }
    const updated = await Package.findByIdAndUpdate(id, { $set: updateFields }, { new: true }).lean();
    if (!updated) {
        throw Object.assign(new Error("Package not found."), {
            statusCode: 404,
        });
    }
    return updated;
};
// Admin: delete package only if no booking references it
const deletePackageByAdmin = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw Object.assign(new Error("Invalid package ID."), {
            statusCode: 400,
        });
    }
    const linkedBookings = await Booking.countDocuments({ packageId: id });
    if (linkedBookings > 0) {
        throw Object.assign(new Error("Cannot delete a package that has existing bookings. Hide it instead."), { statusCode: 400 });
    }
    const deleted = await Package.findByIdAndDelete(id).lean();
    if (!deleted) {
        throw Object.assign(new Error("Package not found."), {
            statusCode: 404,
        });
    }
    return deleted;
};
export const packageService = {
    getAllPackages,
    getPackageById,
    getMyPackages,
    createPackage,
    updatePackage,
    deletePackage,
    getAdminAllPackages,
    updatePackageVisibility,
    deletePackageByAdmin,
};
