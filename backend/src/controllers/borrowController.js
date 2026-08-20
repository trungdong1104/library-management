import Borrow from "../models/Borrow.js";
import Book from "../models/Book.js";
import Reservation from "../models/Reservation.js";
import Notification from "../models/Notification.js";
import Cart from "../models/Cart.js";
import User from "../models/User.js";

const DEFAULT_BORROW_DAYS = 14;

// Endpoint mới: Xác nhận mượn từ giỏ hàng
export const confirmBorrow = async (req, res) => {
  try {
    const { bookId, deliveryMethod, deliveryAddress, deliveryPhone, paymentMethod } = req.body;
    
    let items = [];
    let cart = null;

    if (bookId) {
      // Mượn trực tiếp 1 cuốn
      items = [{ bookId, quantity: 1 }];
    } else {
      // Lấy từ giỏ hàng
      cart = await Cart.findOne({ userId: req.user.id });
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ message: "Giỏ hàng của bạn đang trống." });
      }
      items = cart.items;
    }

    if (deliveryMethod === "delivery" && (!deliveryAddress || !deliveryPhone)) {
      return res.status(400).json({ message: "Vui lòng cung cấp địa chỉ và số điện thoại giao hàng." });
    }

    // Kiểm tra số lượng tồn kho cho TẤT CẢ sách trong mảng items
    for (const item of items) {
      const book = await Book.findById(item.bookId);
      if (!book) return res.status(404).json({ message: `Một cuốn sách không còn tồn tại trong hệ thống.` });
      if (book.availableCopies < item.quantity) {
        return res.status(400).json({ message: `Sách "${book.title}" không đủ số lượng để mượn.` });
      }
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + DEFAULT_BORROW_DAYS);

    let estimatedDeliveryDate = null;
    let trackingTimeline = [];
    let shippingFee = 0;

    if (deliveryMethod === "delivery") {
      shippingFee = 30000;
      estimatedDeliveryDate = new Date();
      estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 2); // default 2 days
      
      const paymentMsg = paymentMethod === 'cod' ? 'Thanh toán tiền mặt khi nhận hàng (COD)' : 
                         paymentMethod === 'momo' ? 'Đã thanh toán qua Ví Momo' : 'Đã thanh toán qua Chuyển khoản';

      trackingTimeline.push({
        status: "pending",
        message: `Đơn đặt mượn đã được hệ thống tiếp nhận. Phương thức: ${paymentMsg}. Chờ thủ thư chuẩn bị sách.`,
      });
    }

    // Cập nhật Reservation nếu có, và trừ số lượng sách NẾU mượn trực tiếp
    for (const item of items) {
      if (bookId) {
        // Chỉ trừ số lượng nếu mượn trực tiếp. Nếu mượn từ giỏ hàng thì đã trừ lúc add to cart rồi.
        const book = await Book.findById(item.bookId);
        if (book) {
          book.availableCopies -= item.quantity;
          await book.save();
        }
      }

      await Reservation.updateOne(
        { bookId: item.bookId, userId: req.user.id, status: { $in: ["pending", "notified"] } },
        { $set: { status: "fulfilled" } }
      );
    }

    // Tạo record Borrow
    const borrow = await Borrow.create({
      userId: req.user.id,
      books: items,
      dueDate,
      deliveryMethod: deliveryMethod || "pickup",
      deliveryAddress,
      deliveryPhone,
      estimatedDeliveryDate,
      trackingTimeline,
      shippingFee,
      paymentMethod: paymentMethod || 'cod'
    });

    if (cart) {
      cart.items = [];
      await cart.save();
    }

    const io = req.app.get("io");
    if (io) io.emit("borrows_updated");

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
      return res.status(400).json({ message: "Sách đã được trả rồi" });
    }

    borrow.status = "returned";
    // Thêm logic cộng lại sách vào kho
    for (const item of borrow.books) {
      const book = await Book.findById(item.bookId);
      if (book) {
        book.availableCopies += item.quantity;
        await book.save();
      }
    }
    await borrow.save();

    const io = req.app.get("io");
    if (io) io.emit("borrows_updated");

    res.json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const getBorrows = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === "member") filter.userId = req.user.id;
    if (req.query.status) filter.status = req.query.status;

    const borrows = await Borrow.find(filter)
      .populate("books.bookId", "title author isbn coverImage")
      .populate("userId", "name email phone")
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

    const days = parseInt(req.body.days) || 7;
    const currentDueDate = new Date(borrow.dueDate);
    currentDueDate.setDate(currentDueDate.getDate() + days);
    borrow.dueDate = currentDueDate;
    await borrow.save();

    const io = req.app.get("io");
    if (io) io.emit("borrows_updated");

    res.json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateDeliveryStatus = async (req, res) => {
  try {
    const { deliveryStatus, paymentStatus, returnPaymentStatus } = req.body;
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ message: "Borrow record not found" });

    if (paymentStatus) borrow.paymentStatus = paymentStatus;
    if (returnPaymentStatus) borrow.returnPaymentStatus = returnPaymentStatus;

    if (deliveryStatus && deliveryStatus !== borrow.deliveryStatus) {
      borrow.deliveryStatus = deliveryStatus;
      
      let message = "";
      if (deliveryStatus === "pending") message = "Chờ thủ thư chuẩn bị sách.";
      else if (deliveryStatus === "delivering") message = "Đơn sách đã được giao cho tài xế. Đang trên đường tới địa chỉ của bạn.";
      else if (deliveryStatus === "delivered") message = "Giao sách thành công! Chúc bạn đọc sách vui vẻ.";
      else if (deliveryStatus === "returning") message = "Tài xế đang trên đường tới thu hồi sách trả lại Thư viện.";
      else if (deliveryStatus === "returned") message = "Đã thu hồi sách về Thư viện thành công.";

      borrow.trackingTimeline.push({
        status: deliveryStatus,
        message
      });

      // Nếu trạng thái là returned (đã trả), cộng lại số lượng sách vào kho
      if (deliveryStatus === "returned") {
        for (const item of borrow.books) {
          const book = await Book.findById(item.bookId);
          if (book) {
            book.availableCopies += item.quantity;
            await book.save();
          }
        }
      }
    }
    await borrow.save();

    const io = req.app.get("io");
    if (io) io.emit("borrows_updated");

    res.json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xóa requestReturn vì đã có luồng trả sách mới

export const cancelUserBorrow = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    
    if (!borrow) return res.status(404).json({ message: "Không tìm thấy đơn mượn sách" });
    if (borrow.userId.toString() !== req.user.id) return res.status(403).json({ message: "Không có quyền thực hiện" });
    if (borrow.deliveryStatus !== "pending") return res.status(400).json({ message: "Chỉ có thể hủy đơn đang chờ xử lý" });

    borrow.deliveryStatus = "cancelled";
    borrow.status = "cancelled";
    borrow.trackingTimeline.push({ status: "cancelled", message: "Người dùng đã tự hủy đơn mượn sách." });
    await borrow.save();

    for (const item of borrow.books) {
      const book = await Book.findById(item.bookId);
      if (book) {
        book.availableCopies += item.quantity;
        await book.save();
      }
    }

    const admins = await User.find({ role: { $in: ["admin", "librarian"] } });
    for (const admin of admins) {
      await Notification.create({
        userId: admin._id,
        message: `Người dùng ${req.user.name || "một thành viên"} đã hủy một đơn Mượn sách.`,
        link: "/orders"
      });
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("borrows_updated");
      io.emit("orders_updated");
      io.emit("notifications_updated");
    }

    res.json({ message: "Đã hủy đơn mượn sách thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
