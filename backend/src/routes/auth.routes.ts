import { Router } from "express";

import {
  getCurrentAdminController,
  loginAdminController,
  logoutAdminController,
} from "../controllers/auth.controller";

import {
  validateAdminLogin,
} from "../middleware/auth.validation";

import {
  authenticateAdmin,
} from "../middleware/auth.middleware";
import { loginRateLimit } from "../middleware/rate-limit";
import { requireTrustedOrigin } from "../middleware/trusted-origin";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.post(
  "/login",
  loginRateLimit,
  requireTrustedOrigin,
  validateAdminLogin,
  loginAdminController
);

router.post(
  "/logout",
  requireTrustedOrigin,
  logoutAdminController
);

router.get(
  "/me",
  authenticateAdmin,
  getCurrentAdminController
);
export default router;
