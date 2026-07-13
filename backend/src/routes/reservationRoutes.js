import express from "express";
import { createReservation, getMyReservations, getAllReservations } from "../controllers/ReservationController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createReservation);
router.get("/", protect, getMyReservations);
router.get("/all", protect, authorize("admin", "librarian"), getAllReservations);

export default router;
