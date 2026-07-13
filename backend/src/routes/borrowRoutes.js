import express from "express";
import { borrowBook, returnBook, getBorrows, extendBorrow, updateDeliveryStatus } from "../controllers/borrowController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getBorrows);
router.post("/", protect, borrowBook);
router.put("/:id/return", protect, authorize("admin", "librarian"), returnBook);
router.put("/:id/extend", protect, authorize("admin", "librarian"), extendBorrow);
router.put("/:id/delivery-status", protect, authorize("admin", "librarian"), updateDeliveryStatus);

export default router;
