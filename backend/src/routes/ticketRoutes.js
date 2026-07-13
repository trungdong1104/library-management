import express from "express";
import { createTicket, getTickets, replyTicket, updateTicketStatus } from "../controllers/ticketController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createTicket);
router.get("/", protect, getTickets);
router.put("/:id/reply", protect, replyTicket);
router.put("/:id/status", protect, authorize("admin", "librarian"), updateTicketStatus);

export default router;
