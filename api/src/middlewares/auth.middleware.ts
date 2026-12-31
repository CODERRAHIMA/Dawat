import { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";

export type UserRole = "ADMIN" | "MANAGER" | "CUSTOMER";

export interface AuthenticatedUser {
  id: string;
  email?: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

const authBaseUrl =
  process.env.BETTER_AUTH_URL ||
  process.env.CLIENT_URL ||
  "http://localhost:3000";

const jwksUrl = new URL(
  process.env.BETTER_AUTH_JWKS_URL || `${authBaseUrl}/api/auth/jwks`
);

const JWKS = createRemoteJWKSet(jwksUrl);
const VALID_ROLES = new Set<UserRole>(["ADMIN", "MANAGER", "CUSTOMER"]);

export const verifyJWT = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Missing bearer token",
      });
    }

    const token = authHeader.slice(7).trim();
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: authBaseUrl,
      audience: authBaseUrl,
    });

    const userId = payload.sub ?? payload.id;
    const role = String(payload.role || "CUSTOMER").toUpperCase() as UserRole;

    if (!userId || !VALID_ROLES.has(role)) {
      return res.status(401).json({
        success: false,
        message: "Invalid token claims",
      });
    }

    req.user = {
      id: String(userId),
      email: payload.email ? String(payload.email) : undefined,
      role,
    };

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: insufficient permissions",
      });
    }

    return next();
  };
};
