import Cart from "../models/Cart.js";
import Book from "../models/Book.js";

// Lấy giỏ hàng của user
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id }).populate("items.bookId", "title author coverImage availableCopies");
    
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }
    
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Thêm sách vào giỏ
export const addToCart = async (req, res) => {
  try {
    const { bookId, quantity = 1 } = req.body;
    
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Sách không tồn tại" });
    if (book.availableCopies < quantity) return res.status(400).json({ message: "Không đủ sách trong kho" });

    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }

    const itemIndex = cart.items.findIndex((item) => item.bookId.toString() === bookId);
    if (itemIndex > -1) {
      return res.status(400).json({ message: "Sách đã có trong giỏ hàng của bạn" });
    } else {
      cart.items.push({ bookId, quantity });
      // Trừ số lượng sách ngay khi thêm vào giỏ hàng
      book.availableCopies -= quantity;
      await book.save();
    }

    await cart.save();
    
    // Populate để trả về data đẹp
    await cart.populate("items.bookId", "title author coverImage availableCopies");
    
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xóa sách khỏi giỏ
export const removeFromCart = async (req, res) => {
  try {
    const { bookId } = req.params;
    const cart = await Cart.findOne({ userId: req.user.id });
    
    if (!cart) return res.status(404).json({ message: "Giỏ hàng trống" });

    const itemToRemove = cart.items.find((item) => item.bookId.toString() === bookId);
    if (itemToRemove) {
      const book = await Book.findById(bookId);
      if (book) {
        book.availableCopies += itemToRemove.quantity;
        await book.save();
      }
      cart.items = cart.items.filter((item) => item.bookId.toString() !== bookId);
      await cart.save();
    }
    
    await cart.populate("items.bookId", "title author coverImage availableCopies");
    
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
