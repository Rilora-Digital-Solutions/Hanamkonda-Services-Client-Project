import express from "express";
import {
  publicServices,
  adminServices,
  createService,
  updateService,
  updateServiceStatus,
  deleteService,
} from "../controllers/serviceController.js";
import { requireAdmin } from "../middleware/auth.js";
import { serviceUpload } from "../middleware/upload.js";

const router = express.Router();

router.get("/services", publicServices);
router.get("/admin/services", requireAdmin, adminServices);
router.post("/admin/services", requireAdmin, serviceUpload.single("image"), createService);
router.put("/admin/services/:id", requireAdmin, serviceUpload.single("image"), updateService);
router.patch("/admin/services/:id", requireAdmin, serviceUpload.single("image"), updateService);
router.patch("/admin/services/:id/status", requireAdmin, updateServiceStatus);
router.delete("/admin/services/:id", requireAdmin, deleteService);

export default router;
