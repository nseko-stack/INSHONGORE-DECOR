import { NextFunction, Request, Response } from "express";
import { getTrustedOrigins } from "../config/security";

export function requireTrustedOrigin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const origin = req.get("origin");

  if (!origin || !getTrustedOrigins().has(origin)) {
    res.status(403).json({
      success: false,
      message: "Request origin is not allowed",
    });
    return;
  }

  next();
}
