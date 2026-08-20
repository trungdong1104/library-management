import express from "express";
import { upload } from "../middleware/uploadMiddleware.js";
import { uploadBookCover, uploadMultipleBookCovers, deleteBookCover } from "../controllers/uploadController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/book-cover", protect, authorize("admin", "librarian"), upload.single("cover"), uploadBookCover);
router.post("/book-covers-multiple", protect, authorize("admin", "librarian"), upload.array("covers"), uploadMultipleBookCovers);
router.delete("/book-cover/:filename", protect, authorize("admin", "librarian"), deleteBookCover);

router.post("/swap-cover", protect, upload.single("cover"), uploadBookCover);

export default router;
