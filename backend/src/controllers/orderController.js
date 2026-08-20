import Order from "../models/Order.js";
import Book from "../models/Book.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

export const createOrder = async (req, res) => {
  try {
    const { items = [], deliveryAddress, deliveryPhone } = req.body;
    
    if (!deliveryAddress) {
      return res.status(400).json({ message: "Vui lòng cung cấp địa chỉ giao hàng." });
    }
    if (!deliveryPhone) {
      return res.status(400).json({ message: "Vui lòng cung cấp số điện thoại." });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Không có sản phẩm nào trong đơn hàng." });
    }

    let totalPrice = 0;
    const validatedItems = [];

    // Verify all books first
    for (const item of items) {
      const book = await Book.findById(item.bookId);
      if (!book) return res.status(404).json({ message: "Một sách trong đơn không tồn tại." });
      
      if (book.price <= 0) {
        return res.status(400).json({ message: `Sách "${book.title}" không bán.` });
      }
      if (book.availableCopies < item.quantity) {
        return res.status(400).json({ message: `Không đủ sách "${book.title}" trong kho.` });
      }

      totalPrice += book.price * item.quantity;
      validatedItems.push({ bookId: item.bookId, quantity: item.quantity, bookDoc: book });
    }

    const order = await Order.create({
      userId: req.user.id,
      items: items.map(item => ({ bookId: item.bookId, quantity: item.quantity })),
      totalPrice,
      deliveryAddress,
      deliveryPhone,
      trackingTimeline: [{ status: "pending", message: "Đơn hàng đã được đặt thành công. Chờ hệ thống xác nhận." }]
    });

    // Deduct inventory
    for (const item of validatedItems) {
      item.bookDoc.availableCopies -= item.quantity;
      item.bookDoc.totalCopies -= item.quantity; 
      await item.bookDoc.save();
    }

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createOrderAdmin = async (req, res) => {
  try {
    const { userId, items = [], deliveryAddress, deliveryPhone } = req.body;
    
    if (!userId || !deliveryAddress || !deliveryPhone || items.length === 0) {
      return res.status(400).json({ message: "Vui lòng cung cấp đủ thông tin và sản phẩm." });
    }

    let totalPrice = 0;
    const validatedItems = [];

    for (const item of items) {
      const book = await Book.findById(item.bookId);
      if (!book) return res.status(404).json({ message: "Sách không tồn tại." });
      
      if (book.price <= 0) return res.status(400).json({ message: `Sách "${book.title}" này không bán.` });
      if (book.availableCopies < item.quantity) return res.status(400).json({ message: `Không đủ sách "${book.title}" trong kho.` });

      totalPrice += book.price * item.quantity;
      validatedItems.push({ bookId: item.bookId, quantity: item.quantity, bookDoc: book });
    }

    const order = await Order.create({
      userId,
      items: items.map(item => ({ bookId: item.bookId, quantity: item.quantity })),
      totalPrice,
      deliveryAddress,
      deliveryPhone,
      trackingTimeline: [{ status: "pending", message: "Đơn hàng đã được đặt qua Admin." }]
    });

    for (const item of validatedItems) {
      item.bookDoc.availableCopies -= item.quantity;
      item.bookDoc.totalCopies -= item.quantity; 
      await item.bookDoc.save();
    }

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
      .populate("items.bookId", "title coverImage price")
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
      for (const item of order.items) {
        const book = await Book.findById(item.bookId);
        if (book) {
          book.availableCopies += item.quantity;
          book.totalCopies += item.quantity;
          await book.save();
        }
      }
    }

    let message = "";
    if (status === "processing") message = "Đơn hàng đang được đóng gói và chuẩn bị.";
    else if (status === "delivering") message = "Đơn hàng đang trên đường giao đến bạn.";
    else if (status === "completed") message = "Đơn hàng đã được giao thành công. Cảm ơn bạn đã mua sách!";
    else if (status === "cancelled") message = "Đơn hàng đã bị hủy bởi hệ thống.";

    order.trackingTimeline.push({ status, message });
    order.status = status;
    await order.save();

    const io = req.app.get("io");
    if (io) io.emit("orders_updated");

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const cancelUserOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    if (order.userId.toString() !== req.user.id) return res.status(403).json({ message: "Không có quyền thực hiện" });
    if (order.status !== "pending") return res.status(400).json({ message: "Chỉ có thể hủy đơn đang chờ xử lý" });

    order.trackingTimeline.push({ status: "cancelled", message: "Người dùng đã tự hủy đơn hàng." });
    order.status = "cancelled";
    await order.save();

    for (const item of order.items) {
      const book = await Book.findById(item.bookId);
      if (book) {
        book.availableCopies += item.quantity;
        book.totalCopies += item.quantity;
        await book.save();
      }
    }

    const admins = await User.find({ role: { $in: ["admin", "librarian"] } });
    for (const admin of admins) {
      await Notification.create({
        userId: admin._id,
        message: `Người dùng ${req.user.name || "một thành viên"} đã hủy một đơn Mua sách.`,
        link: "/orders"
      });
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("orders_updated");
      io.emit("notifications_updated");
    }

    res.json({ message: "Đã hủy đơn hàng thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createGuestOrder = async (req, res) => {
  try {
    const { items = [], guestName, guestEmail, deliveryAddress, deliveryPhone, paymentMethod } = req.body;
    
    if (!guestName || !deliveryAddress || !deliveryPhone) {
      return res.status(400).json({ message: "Vui lòng cung cấp đủ thông tin người nhận (Tên, Địa chỉ, Số điện thoại)." });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Không có sản phẩm nào trong đơn hàng." });
    }

    let totalPrice = 0;
    const validatedItems = [];

    // Verify all books first
    for (const item of items) {
      const book = await Book.findById(item.bookId);
      if (!book) return res.status(404).json({ message: "Một sách trong đơn không tồn tại." });
      
      if (book.price <= 0) {
        return res.status(400).json({ message: `Sách "${book.title}" không bán.` });
      }
      if (book.availableCopies < item.quantity) {
        return res.status(400).json({ message: `Không đủ sách "${book.title}" trong kho.` });
      }

      totalPrice += book.price * item.quantity;
      validatedItems.push({ bookId: item.bookId, quantity: item.quantity, bookDoc: book });
    }
    
    const shippingFee = 30000;
    const orderCode = Number(String(Date.now()).slice(-6));

    const order = await Order.create({
      guestName,
      guestEmail,
      items: items.map(item => ({ bookId: item.bookId, quantity: item.quantity })),
      totalPrice: totalPrice + shippingFee,
      deliveryAddress,
      deliveryPhone,
      paymentMethod: paymentMethod || 'cod',
      paymentStatus: 'pending',
      orderCode,
      trackingTimeline: [{ status: "pending", message: "Đơn hàng vãng lai đã được đặt thành công. Chờ hệ thống xác nhận." }]
    });

    // Deduct inventory
    for (const item of validatedItems) {
      item.bookDoc.availableCopies -= item.quantity;
      item.bookDoc.totalCopies -= item.quantity; 
      await item.bookDoc.save();
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("orders_updated");
    }

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
