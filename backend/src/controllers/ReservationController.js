import Reservation from "../models/Reservation.js";
import Book from "../models/Book.js";

// @desc    Create a reservation for a book
// @route   POST /api/reservations
// @access  Private
export const createReservation = async (req, res) => {
  const { bookId } = req.body;
  
  try {
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Không tìm thấy sách" });
    if (book.availableCopies > 0) {
      return res.status(400).json({ message: "Sách này vẫn còn, bạn có thể mượn trực tiếp." });
    }

    const existing = await Reservation.findOne({ bookId, userId: req.user.id, status: "pending" });
    if (existing) {
      return res.status(400).json({ message: "Bạn đã đặt trước cuốn sách này rồi." });
    }

    await Reservation.create({ bookId, userId: req.user.id });
    res.status(201).json({ message: "Đặt trước thành công! Chúng tôi sẽ thông báo khi sách có sẵn." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reservations for current user
// @route   GET /api/reservations
// @access  Private
export const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ userId: req.user.id })
      .populate("bookId", "title coverImage")
      .sort("-createdAt");
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reservations (Admin/Librarian only)
// @route   GET /api/reservations/all
// @access  Private/Admin
export const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate("bookId", "title coverImage availableCopies")
      .populate("userId", "name email")
      .sort("-createdAt");
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
