import express from "express";
import { createOrder, getOrders, updateOrderStatus, createOrderAdmin } from "../controllers/orderController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createOrder);
router.post("/admin", protect, authorize("admin", "librarian"), createOrderAdmin);
router.get("/", protect, getOrders);
router.put("/:id/status", protect, authorize("admin", "librarian"), updateOrderStatus);

export default router;
