import express from "express";
import {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from "../controllers/bookController.js";
import { addReview, getReviews } from "../controllers/ReviewController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getBooks);
router.get("/:id", getBookById);
router.post("/", protect, authorize("admin", "librarian"), createBook);
router.put("/:id", protect, authorize("admin", "librarian"), updateBook);
router.delete("/:id", protect, authorize("admin", "librarian"), deleteBook);

router.post("/:id/reviews", protect, addReview);
router.get("/:id/reviews", getReviews);

export default router;
