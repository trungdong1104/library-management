import SwapBook from "../models/SwapBook.js";
import SwapRequest from "../models/SwapRequest.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

// Lấy danh sách sách đang cho trao đổi (trừ sách của chính mình)
export const getAvailableSwapBooks = async (req, res) => {
  try {
    const filter = { status: "available" };
    
    // Nếu có req.user (middleware tùy chọn) thì loại trừ sách của họ
    // Nhưng vì ta bỏ protect, req.user có thể undefined, trả về toàn bộ
    // Frontend sẽ tự lọc sách của họ ra
    
    const books = await SwapBook.find(filter).populate("userId", "name").sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy sách mà mình đã đăng
export const getMySwapBooks = async (req, res) => {
  try {
    const books = await SwapBook.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Đăng sách lên chợ
export const createSwapBook = async (req, res) => {
  try {
    const { title, author, category, condition, description, coverImage } = req.body;
    
    if (!title || !author || !category) {
      return res.status(400).json({ message: "Vui lòng nhập đủ tên sách, tác giả và thể loại." });
    }

    const book = await SwapBook.create({
      userId: req.user.id,
      title,
      author,
      category,
      condition,
      description,
      coverImage
    });

    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Cập nhật sách đã đăng
export const updateSwapBook = async (req, res) => {
  try {
    const { id } = req.params;
    const book = await SwapBook.findOne({ _id: id, userId: req.user.id });
    
    if (!book) return res.status(404).json({ message: "Không tìm thấy sách hoặc không có quyền sửa." });
    if (book.status !== "available") return res.status(400).json({ message: "Không thể sửa sách đang trao đổi hoặc đã đổi thành công." });

    Object.assign(book, req.body);
    await book.save();
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xóa sách đã đăng
export const deleteSwapBook = async (req, res) => {
  try {
    const { id } = req.params;
    const book = await SwapBook.findOne({ _id: id, userId: req.user.id });
    
    if (!book) return res.status(404).json({ message: "Không tìm thấy sách hoặc không có quyền xóa." });
    if (book.status !== "available") return res.status(400).json({ message: "Không thể xóa sách đang trao đổi hoặc đã đổi thành công." });

    await book.deleteOne();
    res.json({ message: "Xóa sách thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin: Xóa sách trên chợ và gửi thông báo
export const adminDeleteSwapBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const book = await SwapBook.findById(id);
    if (!book) return res.status(404).json({ message: "Không tìm thấy sách." });
    
    if (book.status !== "available") {
      return res.status(400).json({ message: "Sách đang trao đổi hoặc đã đổi thành công, không thể xóa." });
    }

    const userId = book.userId;
    const title = book.title;

    await book.deleteOne();

    // Gửi thông báo cho user
    if (reason) {
      await Notification.create({
        userId,
        message: `Sách "${title}" của bạn đã bị Admin gỡ khỏi Chợ trao đổi. Lý do: ${reason}`,
        link: "/my-swaps"
      });
    }

    res.json({ message: "Admin xóa sách thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Tạo yêu cầu trao đổi
export const createSwapRequest = async (req, res) => {
  try {
    const { requestedBookId, offeredBookId, deliveryAddressRequester, deliveryPhoneRequester } = req.body;

    const requestedBook = await SwapBook.findById(requestedBookId);
    if (!requestedBook || requestedBook.status !== "available") {
      return res.status(400).json({ message: "Sách này không còn khả dụng để đổi." });
    }

    const offeredBook = await SwapBook.findOne({ _id: offeredBookId, userId: req.user.id });
    if (!offeredBook || offeredBook.status !== "available") {
      return res.status(400).json({ message: "Sách bạn đem đi đổi không hợp lệ hoặc đã bị khóa." });
    }

    const request = await SwapRequest.create({
      requesterId: req.user.id,
      ownerId: requestedBook.userId,
      requestedBookId,
      offeredBookId,
      deliveryAddressRequester,
      deliveryPhoneRequester
    });

    // Tạm khóa sách đem đi đổi để không bị người khác lấy mất
    offeredBook.status = "swapping";
    await offeredBook.save();

    // Thông báo cho chủ sách (User 1)
    await Notification.create({
      userId: requestedBook.userId,
      message: `${req.user.name || "Một người dùng"} muốn trao đổi cuốn sách "${requestedBook.title}" của bạn.`,
      link: "/my-swaps"
    });

    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xem các lời mời trao đổi (cho cả requester và owner)
export const getMySwapRequests = async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      $or: [{ requesterId: req.user.id }, { ownerId: req.user.id }]
    })
    .populate("requesterId", "name phone address")
    .populate("ownerId", "name phone address")
    .populate("requestedBookId")
    .populate("offeredBookId")
    .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Cập nhật trạng thái Swap
export const updateSwapStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // accepted, rejected, delivering, completed

    const request = await SwapRequest.findById(id)
      .populate("requestedBookId")
      .populate("offeredBookId");

    if (!request) return res.status(404).json({ message: "Không tìm thấy yêu cầu trao đổi." });

    // Quyền của User (Owner)
    if (status === "accepted" || status === "rejected") {
      if (request.ownerId.toString() !== req.user.id) {
        return res.status(403).json({ message: "Bạn không có quyền duyệt yêu cầu này." });
      }
      
      request.status = status;
      await request.save();

      if (status === "accepted") {
        request.requestedBookId.status = "swapping";
        await request.requestedBookId.save();

        // Gửi thông báo cho Requester
        await Notification.create({
          userId: request.requesterId,
          message: `Lời mời đổi lấy cuốn "${request.requestedBookId.title}" đã được chấp nhận! Vui lòng chờ Admin liên hệ giao sách.`,
          link: "/my-swaps"
        });

        // Gửi thông báo cho tất cả Admin
        const admins = await User.find({ role: { $in: ["admin", "librarian"] } });
        const adminNotifications = admins.map(admin => ({
          userId: admin._id,
          message: `Có đơn đổi sách mới (bởi ${req.user.name || "Người dùng"}) vừa được chấp thuận. Vui lòng tiến hành lấy - giao sách chéo.`,
          link: "/admin/swaps"
        }));
        await Notification.insertMany(adminNotifications);

      } else if (status === "rejected") {
        request.offeredBookId.status = "available";
        await request.offeredBookId.save();

        // Gửi thông báo cho Requester
        await Notification.create({
          userId: request.requesterId,
          message: `Rất tiếc, lời mời đổi lấy cuốn "${request.requestedBookId.title}" của bạn đã bị từ chối.`,
          link: "/my-swaps"
        });
      }

      return res.json(request);
    }

    // Quyền của Admin
    if (status === "delivering" || status === "completed") {
      if (req.user.role !== "admin" && req.user.role !== "librarian") {
        return res.status(403).json({ message: "Chỉ Admin mới có quyền cập nhật giao hàng." });
      }

      request.status = status;
      await request.save();

      if (status === "completed") {
        request.requestedBookId.status = "swapped";
        request.offeredBookId.status = "swapped";
        await request.requestedBookId.save();
        await request.offeredBookId.save();

        // Thông báo cho cả 2 người dùng
        await Notification.create({
          userId: request.ownerId,
          message: `Đơn trao đổi sách "${request.requestedBookId.title}" đã hoàn tất! Cảm ơn bạn.`,
          link: "/my-swaps"
        });
        await Notification.create({
          userId: request.requesterId,
          message: `Đơn trao đổi sách "${request.requestedBookId.title}" đã hoàn tất! Cảm ơn bạn.`,
          link: "/my-swaps"
        });
      }

      return res.json(request);
    }

    res.status(400).json({ message: "Trạng thái không hợp lệ." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin: Lấy tất cả các đơn đổi sách cần giao (hoặc đang chờ)
export const getAdminSwapRequests = async (req, res) => {
  try {
    const requests = await SwapRequest.find({})
    .populate("requesterId", "name phone address")
    .populate("ownerId", "name phone address")
    .populate("requestedBookId")
    .populate("offeredBookId")
    .sort({ updatedAt: -1 });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
