import express from "express";
import { createOrder, getOrders, updateOrderStatus, createOrderAdmin, cancelUserOrder, createGuestOrder } from "../controllers/orderController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/guest", createGuestOrder);
router.post("/", protect, createOrder);
router.post("/admin", protect, authorize("admin", "librarian"), createOrderAdmin);
router.get("/", protect, getOrders);
router.put("/:id/status", protect, authorize("admin", "librarian"), updateOrderStatus);
router.put("/:id/cancel", protect, cancelUserOrder);

export default router;
