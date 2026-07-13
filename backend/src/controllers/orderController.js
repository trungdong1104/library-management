import Order from "../models/Order.js";
import Book from "../models/Book.js";

export const createOrder = async (req, res) => {
  try {
    const { bookId, quantity = 1, deliveryAddress, deliveryPhone } = req.body;
    
    if (!deliveryAddress) {
      return res.status(400).json({ message: "Vui lòng cung cấp địa chỉ giao hàng." });
    }
    if (!deliveryPhone) {
      return res.status(400).json({ message: "Vui lòng cung cấp số điện thoại." });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Sách không tồn tại." });
    
    if (book.price <= 0) {
      return res.status(400).json({ message: "Sách này không bán." });
    }
    if (book.availableCopies < quantity) {
      return res.status(400).json({ message: "Không đủ sách trong kho." });
    }

    const totalPrice = book.price * quantity;

    const order = await Order.create({
      userId: req.user.id,
      bookId,
      quantity,
      totalPrice,
      deliveryAddress,
      deliveryPhone,
    });

    // Deduct inventory
    book.availableCopies -= quantity;
    book.totalCopies -= quantity; 
    await book.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createOrderAdmin = async (req, res) => {
  try {
    const { userId, bookId, quantity = 1, deliveryAddress, deliveryPhone } = req.body;
    
    if (!userId || !bookId || !deliveryAddress || !deliveryPhone) {
      return res.status(400).json({ message: "Vui lòng cung cấp đủ thông tin." });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Sách không tồn tại." });
    
    if (book.price <= 0) return res.status(400).json({ message: "Sách này không bán." });
    if (book.availableCopies < quantity) return res.status(400).json({ message: "Không đủ sách trong kho." });

    const totalPrice = book.price * quantity;

    const order = await Order.create({
      userId,
      bookId,
      quantity,
      totalPrice,
      deliveryAddress,
      deliveryPhone,
    });

    book.availableCopies -= quantity;
    book.totalCopies -= quantity; 
    await book.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === "member") filter.userId = req.user.id;

    const orders = await Order.find(filter)
      .populate("bookId", "title coverImage")
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    
    if (!order) return res.status(404).json({ message: "Order not found" });

    // If cancelling, restore inventory
    if (status === "cancelled" && order.status !== "cancelled") {
      const book = await Book.findById(order.bookId);
      if (book) {
        book.availableCopies += order.quantity;
        book.totalCopies += order.quantity;
        await book.save();
      }
    }

    order.status = status;
    await order.save();

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
