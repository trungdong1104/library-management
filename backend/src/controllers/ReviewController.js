import Review from "../models/Review.js";
import Book from "../models/Book.js";

// @desc    Add or update a review
// @route   POST /api/books/:id/reviews
// @access  Private
export const addReview = async (req, res) => {
  const { rating, comment } = req.body;
  const bookId = req.params.id;

  if (!rating || !comment) {
    return res.status(400).json({ message: "Vui lòng nhập đánh giá và bình luận." });
  }

  try {
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Không tìm thấy sách" });

    // Check if user already reviewed
    const existingReview = await Review.findOne({ bookId, userId: req.user.id });

    if (existingReview) {
      existingReview.rating = Number(rating);
      existingReview.comment = comment;
      await existingReview.save();
    } else {
      await Review.create({
        bookId,
        userId: req.user.id,
        rating: Number(rating),
        comment,
      });
    }

    // Recalculate average rating
    const allReviews = await Review.find({ bookId });
    book.reviewCount = allReviews.length;
    book.averageRating = allReviews.reduce((acc, item) => item.rating + acc, 0) / allReviews.length;
    await book.save();

    res.status(201).json({ message: "Đánh giá đã được ghi nhận." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reviews for a book
// @route   GET /api/books/:id/reviews
// @access  Public
export const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ bookId: req.params.id })
      .populate("userId", "name")
      .sort("-createdAt");
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
