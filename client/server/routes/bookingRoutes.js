import express from "express";
import {
  createBooking,
  listBookings,
  getBooking,
  updateBooking,
  deleteBooking,
  dashboardStats,
} from "../controllers/bookingController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/bookings", createBooking);
router.get("/admin/dashboard/stats", requireAdmin, dashboardStats);
router.get("/admin/bookings", requireAdmin, listBookings);
router.get("/admin/bookings/:id", requireAdmin, getBooking);
router.patch("/admin/bookings/:id", requireAdmin, updateBooking);
router.delete("/admin/bookings/:id", requireAdmin, deleteBooking);

export default router;
