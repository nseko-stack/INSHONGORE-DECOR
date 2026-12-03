import {
  Request,
  Response,
  NextFunction,
} from "express";

import jwt from "jsonwebtoken";
import {
  getJwtAudience,
  getJwtSecret,
  getTrustedOrigins,
  getJwtIssuer,
} from "../config/security";

export const authenticateAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      const origin = req.get("origin");

      if (!origin || !getTrustedOrigins().has(origin)) {
        res.status(403).json({
          success: false,
          message: "Request origin is not allowed",
        });
        return;
      }
    }

    const token = req.cookies.admin_token;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const decoded = jwt.verify(
      token,
      getJwtSecret(),
      {
        algorithms: ["HS256"],
        issuer: getJwtIssuer(),
        audience: getJwtAudience(),
      }
    ) as {
      id: number;
      email: string;
    };

    if (!Number.isInteger(decoded.id) || typeof decoded.email !== "string") {
      res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
      return;
    }

    req.admin = {
      id: decoded.id,
      email: decoded.email,
    };

    next();
  } catch (error) {
    console.error(
      "Authentication error:",
      error
    );

    res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
};
