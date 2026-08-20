import express from "express";
import { confirmBorrow, getBorrows, extendBorrow, updateDeliveryStatus, returnBook, cancelUserBorrow } from "../controllers/borrowController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getBorrows);
router.post("/", protect, confirmBorrow);
router.post("/confirm", protect, confirmBorrow);
router.put("/:id/extend", protect, authorize("admin", "librarian"), extendBorrow);
router.put("/:id/return", protect, authorize("admin", "librarian"), returnBook);
router.put("/:id/delivery-status", protect, authorize("admin", "librarian"), updateDeliveryStatus);
router.put("/:id/cancel", protect, cancelUserBorrow);

export default router;
