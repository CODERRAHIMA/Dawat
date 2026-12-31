import mongoose from "mongoose";
import Business from "./business.model.js";

export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

const ALLOWED_APPROVAL_STATUSES: ApprovalStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
];

export interface UpsertBusinessPayload {
  businessName: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  logo?: string | null;
}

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

  const updated = await Business.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).lean<{ managerId?: string; approvalStatus?: ApprovalStatus }>();

  if (updated?.approvalStatus === "APPROVED" && updated.managerId) {
    const db = mongoose.connection.db;
    if (db) {
      const managerId = String(updated.managerId);
      const userFilter = mongoose.Types.ObjectId.isValid(managerId)
        ? {
            $or: [
              { _id: new mongoose.Types.ObjectId(managerId) },
              { _id: managerId },
            ],
          }
        : { _id: managerId };

      await db.collection("user").updateOne(userFilter as never, {
        $set: { role: "MANAGER", updatedAt: new Date() },
      });
    }
  }

  return updated;
};


const getBusinessByManagerId = async (managerId: string) => {
  return await Business.findOne({ managerId }).lean();
};

const upsertBusinessByManagerId = async (
  managerId: string,
  payload: UpsertBusinessPayload
) => {
  return await Business.findOneAndUpdate(
    { managerId },
    {
      $set: {
        businessName: payload.businessName.trim(),
        description: payload.description.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim().toLowerCase(),
        address: payload.address.trim(),
        logo: payload.logo?.trim() || null,
      },
      $setOnInsert: {
        managerId,
        approvalStatus: "PENDING",
        isActive: true,
      },
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();
};

export const businessService = {
  getAllBusinesses,
  updateBusinessStatus,
  getBusinessByManagerId,
  upsertBusinessByManagerId,
};
