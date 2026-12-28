import type { Request, Response, NextFunction } from "express";
import { packageService } from "./package.service.js";

const getAllPackages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const packages = await packageService.getAllPackages();

    res.status(200).json({
      success: true,
      message: "Packages fetched successfully",
      data: packages,
    });
  } catch (error) {
    next(error);
  }
};

const getPackageById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const packageData = await packageService.getPackageById(id as string);

    if (!packageData) {
      res.status(404).json({
        success: false,
        message: "Package not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Package fetched successfully",
      data: packageData,
    });
  } catch (error) {
    next(error);
  }
};

export const packageController = {
  getAllPackages,
  getPackageById,
};