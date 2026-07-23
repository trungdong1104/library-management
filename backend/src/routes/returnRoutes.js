import express from "express";
import {
  createReturnRequest,
  getUserReturns,
  getAdminReturns,
  approveReturn,
  shipReturn,
  completeReturn,
  updatePaymentStatus
} from "../controllers/returnController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// User routes
router.post("/request", createReturnRequest);
router.get("/user", getUserReturns);

// Admin routes
router.get("/admin", authorize("admin", "librarian"), getAdminReturns);
router.put("/approve/:id", authorize("admin", "librarian"), approveReturn);
router.put("/ship/:id", authorize("admin", "librarian"), shipReturn);
router.put("/complete/:id", authorize("admin", "librarian"), completeReturn);
router.put("/payment/:id", authorize("admin", "librarian"), updatePaymentStatus);

export default router;
