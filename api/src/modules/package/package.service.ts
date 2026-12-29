import { SortOrder } from "mongoose";
import Package from "./package.model.js";
import Business from "../business/business.model.js";

export type PackageQuery = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "default" | "price-asc" | "price-desc";
  page?: number;
  limit?: number;
};

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get all published packages for public view
const getAllPackages = async (query: PackageQuery = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 9));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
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

  const sort: Record<string, SortOrder> =
    query.sort === "price-asc"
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
const getMyPackages = async (email: string) => {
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
const getPackageById = async (id: string) => {
  return await Package.findById(id)
    .populate("businessId", "businessName logo address")
    .lean();
};

export const packageService = {
  getAllPackages,
  getPackageById,
  getMyPackages,
};