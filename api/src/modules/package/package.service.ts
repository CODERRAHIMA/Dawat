import Package from "./package.model.js";

const getAllPackages = async () => {
  return await Package.find()
    .populate("businessId", "businessName logo address")
    .lean();
};

const getPackageById = async (id: string) => {
  return await Package.findById(id)
    .populate("businessId", "businessName logo address")
    .lean();
};

export const packageService = {
  getAllPackages,
  getPackageById,
};