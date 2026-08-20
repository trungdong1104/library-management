import Book from "../models/Book.js";
import User from "../models/User.js";
import Borrow from "../models/Borrow.js";
import Order from "../models/Order.js";
import ReturnRequest from "../models/ReturnRequest.js";
import Ticket from "../models/Ticket.js";

export const getOverview = async (req, res) => {
  try {
    const [totalBooks, totalMembers, totalBorrows, currentlyBorrowed, returned] = await Promise.all([
      Book.countDocuments(),
      User.countDocuments({ role: "member" }),
      Borrow.countDocuments(),
      Borrow.countDocuments({ status: "borrowed" }),
      Borrow.countDocuments({ status: "returned" }),
    ]);

    const overdue = await Borrow.countDocuments({
      status: "borrowed",
      dueDate: { $lt: new Date() },
    });

    res.json({ totalBooks, totalMembers, totalBorrows, currentlyBorrowed, returned, overdue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMostBorrowed = async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 5;
    const result = await Borrow.aggregate([
      { $unwind: "$books" },
      { $group: { _id: "$books.bookId", borrowCount: { $sum: "$books.quantity" } } },
      { $sort: { borrowCount: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "books",
          localField: "_id",
          foreignField: "_id",
          as: "book",
        },
      },
      { $unwind: "$book" },
      {
        $project: {
          _id: 0,
          bookId: "$book._id",
          title: "$book.title",
          author: "$book.author",
          borrowCount: 1,
        },
      },
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getBorrowsByMonth = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const result = await Borrow.aggregate([
      { $match: { borrowDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: "$borrowDate" }, month: { $month: "$borrowDate" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.json(result.map((r) => ({ year: r._id.year, month: r._id.month, count: r.count })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getBooksByCategory = async (req, res) => {
  try {
    const result = await Book.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);
    
    // Handle missing categories
    const formatted = result.map((r) => ({
      name: r._id || "Khác",
      value: r.count,
    }));
    
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAdminBadges = async (req, res) => {
  try {
    const [pendingOrders, pendingBorrows, pendingReturns, openTickets] = await Promise.all([
      Order.countDocuments({ status: "pending" }),
      Borrow.countDocuments({ status: "borrowed", deliveryStatus: "pending" }),
      ReturnRequest.countDocuments({ status: "pending" }),
      Ticket.countDocuments({ status: "open" }),
    ]);

    res.json({
      orders: pendingOrders,
      borrows: pendingBorrows,
      returns: pendingReturns,
      support: openTickets,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
