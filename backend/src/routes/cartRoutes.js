import express from "express";
import { getCart, addToCart, removeFromCart, checkoutCart } from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getCart);
router.post("/add", addToCart);
router.post("/checkout", checkoutCart);
router.delete("/remove/:bookId", removeFromCart);

export default router;
