import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getAvailableSwapBooks,
  getMySwapBooks,
  createSwapBook,
  createSwapRequest,
  getMySwapRequests,
  updateSwapStatus,
  getAdminSwapRequests,
  updateSwapBook,
  deleteSwapBook,
  adminDeleteSwapBook
} from "../controllers/swapController.js";

const router = express.Router();

router.get("/books", protect, getAvailableSwapBooks);
router.get("/my-books", protect, getMySwapBooks);
router.post("/books", protect, createSwapBook);
router.put("/books/:id", protect, updateSwapBook);
router.delete("/books/:id", protect, deleteSwapBook);

router.post("/requests", protect, createSwapRequest);
router.get("/requests", protect, getMySwapRequests);
router.put("/requests/:id/status", protect, updateSwapStatus);

router.get("/admin", protect, authorize("admin", "librarian"), getAdminSwapRequests);
router.delete("/admin/books/:id", protect, authorize("admin", "librarian"), adminDeleteSwapBook);

export default router;
