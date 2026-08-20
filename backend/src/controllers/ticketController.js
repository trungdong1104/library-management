import Ticket from "../models/Ticket.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

// @desc    Create a new support ticket
// @route   POST /api/tickets
// @access  Private
export const createTicket = async (req, res) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: "Vui lòng nhập chủ đề và nội dung." });
    }

    const ticket = await Ticket.create({
      userId: req.user.id,
      subject,
      message,
    });

    // Notify all admins/librarians
    const admins = await User.find({ role: { $in: ["admin", "librarian"] } });
    const adminNotifications = admins.map((admin) => ({
      userId: admin._id,
      message: `Có tin nhắn liên hệ mới từ người dùng: "${subject}"`,
      link: "/support",
    }));
    if (adminNotifications.length > 0) {
      await Notification.insertMany(adminNotifications);
    }

    const io = req.app.get("io");
    if (io) io.emit("tickets_updated");

    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tickets
// @route   GET /api/tickets
// @access  Private
export const getTickets = async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin" || req.user.role === "librarian";
    const filter = isAdmin ? {} : { userId: req.user.id };

    const tickets = await Ticket.find(filter)
      .populate("userId", "name email")
      .sort("-createdAt");
      
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reply to a ticket (Admin or User)
// @route   PUT /api/tickets/:id/reply
// @access  Private
export const replyTicket = async (req, res) => {
  try {
    const { replyMessage } = req.body;
    if (!replyMessage) {
      return res.status(400).json({ message: "Vui lòng nhập nội dung trả lời." });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Không tìm thấy yêu cầu hỗ trợ." });

    if (ticket.status === "resolved") {
      return res.status(400).json({ message: "Yêu cầu này đã đóng, không thể trả lời thêm." });
    }

    const isAdmin = req.user.role === "admin" || req.user.role === "librarian";

    // Check if user is the owner
    if (!isAdmin && ticket.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Không có quyền trả lời yêu cầu này." });
    }

    // Push new reply
    ticket.replies.push({
      senderRole: isAdmin ? "admin" : "user",
      message: replyMessage
    });

    // We no longer auto-resolve here, let admins resolve it manually
    await ticket.save();

    // Send notifications
    if (isAdmin) {
      await Notification.create({
        userId: ticket.userId,
        message: `Quản trị viên đã phản hồi yêu cầu "${ticket.subject}" của bạn.`,
        link: `/support`,
      });
    } else {
      const admins = await User.find({ role: { $in: ["admin", "librarian"] } });
      const adminNotifications = admins.map((admin) => ({
        userId: admin._id,
        message: `Người dùng đã phản hồi lại trong yêu cầu: "${ticket.subject}"`,
        link: "/support",
      }));
      if (adminNotifications.length > 0) {
        await Notification.insertMany(adminNotifications);
      }
    }

    const io = req.app.get("io");
    if (io) io.emit("tickets_updated");

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update ticket status
// @route   PUT /api/tickets/:id/status
// @access  Private/Admin
export const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Không tìm thấy yêu cầu hỗ trợ." });

    ticket.status = status; // "open" or "resolved"
    await ticket.save();

    const io = req.app.get("io");
    if (io) io.emit("tickets_updated");

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a ticket
// @route   DELETE /api/tickets/:id
// @access  Private/Admin
export const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Không tìm thấy yêu cầu hỗ trợ." });

    await ticket.deleteOne();

    const io = req.app.get("io");
    if (io) io.emit("tickets_updated");

    res.json({ message: "Đã xóa cuộc nói chuyện." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a ticket by admin for a user
// @route   POST /api/tickets/admin
// @access  Private/Admin
export const createAdminTicket = async (req, res) => {
  try {
    const { userId, subject, message } = req.body;
    if (!userId || !subject || !message) {
      return res.status(400).json({ message: "Vui lòng nhập đủ thông tin." });
    }

    const ticket = await Ticket.create({
      userId,
      subject,
      message,
      status: "open",
      createdByAdmin: true,
    });

    await Notification.create({
      userId,
      message: `Quản trị viên đã gửi cho bạn một tin nhắn mới: "${subject}"`,
      link: "/support",
    });

    const io = req.app.get("io");
    if (io) io.emit("tickets_updated");

    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
