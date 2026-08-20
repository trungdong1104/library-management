import User from "../models/User.js";
import Borrow from "../models/Borrow.js";

export const getMembers = async (req, res) => {
  try {
    const members = await User.find({ role: { $ne: "admin" } }).select("-password").sort({ createdAt: -1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const member = await User.findById(req.params.id).select("-password");
    if (!member) return res.status(404).json({ message: "User not found" });
    const borrows = await Borrow.find({ userId: req.params.id })
      .populate("books.bookId", "title author")
      .sort({ createdAt: -1 });
    res.json({ member, borrows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteMember = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Member deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.phone = req.body.phone || user.phone;
    user.address = req.body.address || user.address;
    if (req.body.name) user.name = req.body.name;
    
    await user.save();
    
    // Return user without password
    const updatedUser = await User.findById(user._id).select("-password");
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["member", "librarian"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    
    if (user.role === "admin") {
      return res.status(403).json({ message: "Cannot change role of an admin" });
    }

    user.role = role;
    await user.save();
    
    res.json({ message: "Role updated successfully", user: { _id: user._id, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
