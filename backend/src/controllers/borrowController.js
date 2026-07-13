import Borrow from "../models/Borrow.js";
import Book from "../models/Book.js";
import Reservation from "../models/Reservation.js";
import Notification from "../models/Notification.js";

const DEFAULT_BORROW_DAYS = 14;

export const borrowBook = async (req, res) => {
  try {
    const { bookId, deliveryMethod, deliveryAddress, deliveryPhone } = req.body;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });
    if (book.availableCopies < 1) {
      return res.status(400).json({ message: "No copies available" });
    }

    if (deliveryMethod === "delivery" && !deliveryAddress) {
      return res.status(400).json({ message: "Vui lòng cung cấp địa chỉ giao hàng." });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + DEFAULT_BORROW_DAYS);

    const borrow = await Borrow.create({
      userId: req.user.id,
      bookId,
      dueDate,
      deliveryMethod: deliveryMethod || "pickup",
      deliveryAddress,
      deliveryPhone,
    });

    book.availableCopies -= 1;
    await book.save();

    // Mark user's active reservation for this book as fulfilled
    await Reservation.updateOne(
      { bookId, userId: req.user.id, status: { $in: ["pending", "notified"] } },
      { $set: { status: "fulfilled" } }
    );

    res.status(201).json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ message: "Borrow record not found" });
    if (borrow.status === "returned") {
      return res.status(400).json({ message: "Book already returned" });
    }

    borrow.status = "returned";
    borrow.returnDate = new Date();
    await borrow.save();

    const book = await Book.findById(borrow.bookId);
    if (book) {
      book.availableCopies += 1;
      await book.save();

      // Check for reservations
      const pendingReservation = await Reservation.findOne({ bookId: book._id, status: "pending" }).sort("createdAt");
      if (pendingReservation) {
        pendingReservation.status = "notified";
        await pendingReservation.save();
        
        await Notification.create({
          userId: pendingReservation.userId,
          message: `Tin vui! Sách "${book.title}" bạn đặt trước đã có sẵn tại thư viện.`,
          link: `/books/${book._id}`,
        });
      }
    }

    res.json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getBorrows = async (req, res) => {
  try {
    const filter = {};
    // Member chỉ xem lịch sử của chính mình
    if (req.user.role === "member") filter.userId = req.user.id;
    if (req.query.status) filter.status = req.query.status;

    const borrows = await Borrow.find(filter)
      .populate("bookId", "title author isbn")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.json(borrows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const extendBorrow = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ message: "Borrow record not found" });
    if (borrow.status === "returned") {
      return res.status(400).json({ message: "Book already returned" });
    }

    // Extend by requested days (default 7)
    const days = parseInt(req.body.days) || 7;
    const currentDueDate = new Date(borrow.dueDate);
    currentDueDate.setDate(currentDueDate.getDate() + days);
    borrow.dueDate = currentDueDate;
    await borrow.save();

    res.json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateDeliveryStatus = async (req, res) => {
  try {
    const { deliveryStatus } = req.body;
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ message: "Borrow record not found" });

    borrow.deliveryStatus = deliveryStatus;
    await borrow.save();

    res.json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
