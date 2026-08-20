import Cart from "../models/Cart.js";
import Book from "../models/Book.js";

// Lấy giỏ hàng của user
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id }).populate("items.bookId", "title author coverImage availableCopies price");
    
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
    const { bookId, quantity = 1, action = 'borrow' } = req.body;
    
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Sách không tồn tại" });
    if (book.availableCopies < quantity) return res.status(400).json({ message: "Không đủ sách trong kho" });
    if (action === 'buy' && book.price <= 0) return res.status(400).json({ message: "Sách này không bán" });

    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }

    const itemIndex = cart.items.findIndex((item) => item.bookId.toString() === bookId && item.action === action);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
      book.availableCopies -= quantity;
      if (action === 'buy') {
        book.totalCopies -= quantity;
      }
      await book.save();
    } else {
      cart.items.push({ bookId, quantity, action });
      // Trừ số lượng sách ngay khi thêm vào giỏ hàng
      book.availableCopies -= quantity;
      if (action === 'buy') {
        book.totalCopies -= quantity;
      }
      await book.save();
    }

    await cart.save();
    
    // Populate để trả về data đẹp
    await cart.populate("items.bookId", "title author coverImage availableCopies price");
    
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
        if (itemToRemove.action === 'buy') {
          book.totalCopies += itemToRemove.quantity;
        }
        await book.save();
      }
      cart.items = cart.items.filter((item) => item.bookId.toString() !== bookId);
      await cart.save();
    }
    
    await cart.populate("items.bookId", "title author coverImage availableCopies price");
    
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

import Borrow from "../models/Borrow.js";
import Order from "../models/Order.js";

export const checkoutCart = async (req, res) => {
  try {
    const { deliveryMethod, deliveryAddress, deliveryPhone, paymentMethod } = req.body;
    
    if (deliveryMethod === "delivery" && (!deliveryAddress || !deliveryPhone)) {
      return res.status(400).json({ message: "Vui lòng cung cấp địa chỉ và số điện thoại giao hàng." });
    }

    const cart = await Cart.findOne({ userId: req.user.id }).populate("items.bookId");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Giỏ hàng của bạn đang trống." });
    }

    const borrowItems = cart.items.filter(item => item.action === 'borrow');
    const buyItems = cart.items.filter(item => item.action === 'buy');

    if (borrowItems.length > 0 && buyItems.length > 0) {
      return res.status(400).json({ message: "Bạn không thể mua và mượn cùng 1 lúc" });
    }

    const finalAddress = deliveryMethod === 'pickup' ? 'Nhận tại thư viện' : deliveryAddress;

    const estimatedDeliveryDate = new Date();
    estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 2);
    
    let createdOrder = null;
    let createdBorrow = null;
    let amountToPay = 0;
    const orderCode = Number(String(Date.now()).slice(-6)); // Tạo mã đơn 6 số cho dễ nhìn

    // Process Borrow Items
    if (borrowItems.length > 0) {
      const trackingTimeline = [];
      let shippingFee = 0;
      if (deliveryMethod === "delivery") {
        shippingFee = 30000;
        const paymentMsg = paymentMethod === 'cod' ? 'Thanh toán tiền mặt khi nhận hàng (COD)' : 
                           paymentMethod === 'momo' ? 'Sẽ thanh toán qua Ví MoMo' : 'Sẽ thanh toán qua Chuyển khoản';
        trackingTimeline.push({
          status: "pending",
          message: `Đơn đặt mượn đã được hệ thống tiếp nhận. Phương thức: ${paymentMsg}. Chờ xác nhận.`,
        });
      }
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);

      amountToPay += shippingFee;

      createdBorrow = await Borrow.create({
        userId: req.user.id,
        books: borrowItems.map(item => ({ bookId: item.bookId._id, quantity: item.quantity })),
        dueDate,
        deliveryMethod: deliveryMethod || "pickup",
        deliveryAddress: finalAddress,
        deliveryPhone: deliveryPhone || '',
        estimatedDeliveryDate: deliveryMethod === "delivery" ? estimatedDeliveryDate : null,
        trackingTimeline,
        shippingFee,
        paymentMethod: paymentMethod || 'cod',
        paymentStatus: 'pending',
        orderCode
      });
    }

    // Process Buy Items
    if (buyItems.length > 0) {
      const itemsToOrder = buyItems.map(item => ({
        bookId: item.bookId._id,
        quantity: item.quantity
      }));
      
      const totalPrice = buyItems.reduce((sum, item) => sum + (item.bookId.price || 0) * item.quantity, 0);
      let shippingFee = deliveryMethod === "delivery" ? 30000 : 0;
      
      // Nếu có cả mượn và mua thì chỉ tính ship 1 lần (ở trên đã tính thì mua ko tính, nhưng logic hiện tại cấm mượn và mua cùng lúc nên ko sao)
      amountToPay += (totalPrice + shippingFee);

      createdOrder = await Order.create({
        userId: req.user.id,
        items: itemsToOrder,
        totalPrice,
        deliveryAddress: finalAddress,
        deliveryPhone: deliveryPhone || '',
        paymentMethod: paymentMethod || 'cod',
        paymentStatus: 'pending',
        orderCode
      });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.json({ message: "Thanh toán giỏ hàng thành công!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
