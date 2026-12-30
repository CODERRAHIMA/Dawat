import { Request, Response } from "express";
import { businessService } from "./business.service.js";

const getAllBusinesses = async (_req: Request, res: Response) => {
  try {
    const result = await businessService.getAllBusinesses();
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to load catering managers.",
    });
  }
};

const updateBusinessStatus = async (req: Request, res: Response) => {
  try {
    const result = await businessService.updateBusinessStatus(req.params.id as string, {
      isActive: req.body?.isActive,
      approvalStatus: req.body?.approvalStatus,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err: unknown) {
    const statusCode =
      typeof err === "object" &&
      err !== null &&
      "statusCode" in err &&
      typeof (err as { statusCode?: unknown }).statusCode === "number"
        ? (err as { statusCode: number }).statusCode
        : 500;

    const message =
      err instanceof Error ? err.message : "Failed to update business status.";

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

const getBusinessByManagerId = async (req: Request, res: Response) => {
  try {
    const result = await businessService.getBusinessByManagerId(
      req.params.managerId as string
    );
    res.status(200).json({ success: true, data: result });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to load business profile.",
    });
  }
};

const upsertBusinessByManagerId = async (req: Request, res: Response) => {
  try {
    const { businessName, description, phone, email, address, logo } =
      req.body ?? {};

    if (
      !businessName?.trim() ||
      !description?.trim() ||
      !phone?.trim() ||
      !email?.trim() ||
      !address?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Business name, description, phone, email, and address are required.",
      });
    }

    const result = await businessService.upsertBusinessByManagerId(
      req.params.managerId as string,
      { businessName, description, phone, email, address, logo }
    );

    res.status(200).json({ success: true, data: result });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to save business profile.",
    });
  }
};

export const businessController = {
  getAllBusinesses,
  updateBusinessStatus,
  getBusinessByManagerId,
  upsertBusinessByManagerId,
};
