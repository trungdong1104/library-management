import express from "express";
import { getOverview, getMostBorrowed, getBorrowsByMonth, getBooksByCategory } from "../controllers/statsController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/overview", protect, authorize("admin", "librarian"), getOverview);
router.get("/most-borrowed", protect, authorize("admin", "librarian"), getMostBorrowed);
router.get("/borrows-by-month", protect, authorize("admin", "librarian"), getBorrowsByMonth);
router.get("/books-by-category", protect, authorize("admin", "librarian"), getBooksByCategory);

export default router;
