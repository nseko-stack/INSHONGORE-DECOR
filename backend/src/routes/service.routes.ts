import { Router } from "express";
import { authenticateAdmin } from "../middleware/auth.middleware";

import {
  getServices,
  getService,
  createServiceController,
  updateServiceController,
  deleteServiceController,
  getAllServicesForAdminController,
  updateServiceStatusController,
} from "../controllers/service.controller";

import {
  validateCreateService,
  validateUpdateService,
} from "../middleware/service.validation";

const router = Router();

router.get("/", getServices);

router.get(
  "/admin",
  authenticateAdmin,
  getAllServicesForAdminController
);

router.patch(
  "/:id/status",
  authenticateAdmin,
  updateServiceStatusController
);

router.get("/:id", getService);

router.post(
  "/",
  authenticateAdmin,
  validateCreateService,
  createServiceController
);

router.patch(
  "/:id",
  authenticateAdmin,
  validateUpdateService,
  updateServiceController
);

router.delete(
  "/:id",
  authenticateAdmin,
  deleteServiceController
);

export default router;
