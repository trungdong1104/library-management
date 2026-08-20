import fs from "fs";

export const uploadBookCover = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Không có file nào được upload" });
    const imageUrl = `/uploads/books/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const uploadMultipleBookCovers = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) return res.status(400).json({ message: "Không có file nào được upload" });
    const imageUrls = req.files.map(file => `/uploads/books/${file.filename}`);
    res.json({ imageUrls });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteBookCover = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = `uploads/books/${filename}`;
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.json({ message: "Đã xóa ảnh" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
