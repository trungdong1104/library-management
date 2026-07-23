import ReturnRequest from "../models/ReturnRequest.js";
import Borrow from "../models/Borrow.js";
import Book from "../models/Book.js";

// 1. User: Gửi yêu cầu trả sách
export const createReturnRequest = async (req, res) => {
  try {
    const { borrowId, address, phone, paymentMethod } = req.body;

    const borrow = await Borrow.findById(borrowId);
    if (!borrow) return res.status(404).json({ message: "Đơn mượn không tồn tại" });
    if (borrow.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Không có quyền thao tác" });
    }
    if (borrow.status === "returned") {
      return res.status(400).json({ message: "Sách đã được trả rồi" });
    }

    // Kiểm tra xem đã có yêu cầu nào chưa hoàn thành không
    const existingReq = await ReturnRequest.findOne({
      borrowId,
      status: { $in: ["pending", "approved", "picking"] },
    });
    if (existingReq) {
      return res.status(400).json({ message: "Đã có yêu cầu trả sách đang được xử lý" });
    }

    const fee = 30000; // Giả sử phí vận chuyển thu hồi cố định là 30k

    const returnReq = await ReturnRequest.create({
      userId: req.user.id,
      borrowId,
      listBooks: borrow.books,
      address,
      phone,
      paymentMethod,
      fee,
    });

    res.status(201).json(returnReq);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. User: Lấy danh sách yêu cầu của mình
export const getUserReturns = async (req, res) => {
  try {
    const requests = await ReturnRequest.find({ userId: req.user.id })
      .populate("listBooks.bookId", "title coverImage")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Admin: Lấy tất cả yêu cầu
export const getAdminReturns = async (req, res) => {
  try {
    const requests = await ReturnRequest.find()
      .populate("userId", "name email phone")
      .populate("listBooks.bookId", "title coverImage")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Admin: Duyệt yêu cầu
export const approveReturn = async (req, res) => {
  try {
    const reqId = req.params.id;
    const request = await ReturnRequest.findById(reqId);
    if (!request) return res.status(404).json({ message: "Không tìm thấy yêu cầu" });

    if (request.status !== "pending") {
      return res.status(400).json({ message: "Chỉ có thể duyệt yêu cầu đang chờ" });
    }

    request.status = "approved";
    await request.save();

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5. Admin: Điều Shipper đi lấy
export const shipReturn = async (req, res) => {
  try {
    const request = await ReturnRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Không tìm thấy yêu cầu" });

    if (request.status !== "approved") {
      return res.status(400).json({ message: "Phải duyệt yêu cầu trước khi điều Shipper" });
    }

    request.status = "picking";
    await request.save();

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 6. Admin/Shipper: Xác nhận hoàn tất (đã lấy sách và mang về TV)
export const completeReturn = async (req, res) => {
  try {
    const request = await ReturnRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Không tìm thấy yêu cầu" });

    if (request.status !== "picking") {
      return res.status(400).json({ message: "Chưa điều Shipper đi lấy" });
    }

    request.status = "completed";
    request.paymentStatus = "paid"; // Coi như lúc nhận sách là nhận tiền luôn
    await request.save();

    // Cập nhật lại tồn kho sách
    for (const item of request.listBooks) {
      const book = await Book.findById(item.bookId);
      if (book) {
        book.availableCopies += item.quantity;
        await book.save();
      }
    }

    // Đóng đơn mượn
    const borrow = await Borrow.findById(request.borrowId);
    if (borrow) {
      borrow.status = "returned";
      borrow.returnDate = new Date();
      borrow.deliveryStatus = "returned";
      await borrow.save();
    }

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 7. Admin: Thanh toán (nếu có phí phạt thêm)
export const updatePaymentStatus = async (req, res) => {
  try {
    const request = await ReturnRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Không tìm thấy yêu cầu" });

    request.paymentStatus = "paid";
    await request.save();

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
