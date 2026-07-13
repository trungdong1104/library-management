import express from "express";
import { getMembers, getMemberById, deleteMember, updateProfile } from "../controllers/userController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, authorize("admin", "librarian"), getMembers);
router.get("/:id", protect, authorize("admin", "librarian"), getMemberById);
router.delete("/:id", protect, authorize("admin"), deleteMember);
router.put("/profile", protect, updateProfile);

export default router;
