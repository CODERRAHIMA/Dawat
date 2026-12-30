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

export const businessController = {
  getAllBusinesses,
  updateBusinessStatus,
};
