import mongoose from "mongoose";
import Business from "./business.model.js";

export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

const ALLOWED_APPROVAL_STATUSES: ApprovalStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
];

const getAllBusinesses = async () => {
  return await Business.find().sort({ createdAt: -1 }).lean();
};

const updateBusinessStatus = async (
  id: string,
  payload: { isActive?: boolean; approvalStatus?: ApprovalStatus }
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw Object.assign(new Error("Invalid business ID."), {
      statusCode: 400,
    });
  }

  const updateFields: Record<string, unknown> = {};

  if (payload.isActive !== undefined) {
    if (typeof payload.isActive !== "boolean") {
      throw Object.assign(new Error("isActive must be a boolean."), {
        statusCode: 400,
      });
    }
    updateFields.isActive = payload.isActive;
  }

  if (payload.approvalStatus !== undefined) {
    if (!ALLOWED_APPROVAL_STATUSES.includes(payload.approvalStatus)) {
      throw Object.assign(
        new Error("approvalStatus must be PENDING, APPROVED, or REJECTED."),
        { statusCode: 400 }
      );
    }
    updateFields.approvalStatus = payload.approvalStatus;
  }

  if (Object.keys(updateFields).length === 0) {
    throw Object.assign(
      new Error("Provide isActive or approvalStatus to update."),
      { statusCode: 400 }
    );
  }

  return await Business.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).lean();
};

export const businessService = {
  getAllBusinesses,
  updateBusinessStatus,
};
