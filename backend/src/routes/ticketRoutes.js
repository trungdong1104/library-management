import express from "express";
import { createTicket, getTickets, replyTicket, updateTicketStatus, deleteTicket, createAdminTicket } from "../controllers/ticketController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createTicket);
router.post("/admin", protect, authorize("admin", "librarian"), createAdminTicket);
router.get("/", protect, getTickets);
router.put("/:id/reply", protect, replyTicket);
router.put("/:id/status", protect, authorize("admin", "librarian"), updateTicketStatus);
router.delete("/:id", protect, authorize("admin", "librarian"), deleteTicket);

export default router;
