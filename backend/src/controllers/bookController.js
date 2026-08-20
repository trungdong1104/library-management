import Book from "../models/Book.js";

export const getBooks = async (req, res) => {
  try {
    const { search, category, publisher, minRating, isFlashSale } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (publisher) filter.publisher = { $regex: publisher, $options: "i" };
    if (minRating) filter.averageRating = { $gte: Number(minRating) };
    if (isFlashSale === 'true') filter.isFlashSale = true;
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { isbn: { $regex: search, $options: "i" } },
      ];
    }
    
    let sortObj = { createdAt: -1 }; // default newest
    if (req.query.sort) {
      if (req.query.sort === 'az') sortObj = { title: 1 };
      else if (req.query.sort === 'za') sortObj = { title: -1 };
      else if (req.query.sort === 'rating') sortObj = { averageRating: -1 };
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const skip = (page - 1) * limit;

    const totalBooks = await Book.countDocuments(filter);
    const totalPages = Math.ceil(totalBooks / limit);

    const books = await Book.find(filter).sort(sortObj).skip(skip).limit(limit);
    res.json({ books, totalPages, currentPage: page });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createBook = async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.isbn) {
      data.isbn = `AUTO-${Date.now()}`;
    }
    const book = await Book.create({
      ...data,
      availableCopies: data.totalCopies,
    });
    
    const io = req.app.get("io");
    if (io) io.emit("books_updated");

    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateBook = async (req, res) => {
  try {
    const existingBook = await Book.findById(req.params.id);
    if (!existingBook) return res.status(404).json({ message: "Book not found" });

    const data = { ...req.body };
    
    // Nếu admin thay đổi tổng số lượng bản sao
    if (data.totalCopies !== undefined && data.totalCopies !== existingBook.totalCopies) {
      const difference = data.totalCopies - existingBook.totalCopies;
      data.availableCopies = existingBook.availableCopies + difference;
      
      // Không cho phép giảm tổng số lượng xuống thấp hơn số lượng sách đang cho mượn
      if (data.availableCopies < 0) {
        return res.status(400).json({ 
          message: `Không thể giảm tổng số lượng xuống ${data.totalCopies} vì hiện đang có ${existingBook.totalCopies - existingBook.availableCopies} cuốn đang được mượn.` 
        });
      }
    }

    const book = await Book.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    
    const io = req.app.get("io");
    if (io) io.emit("books_updated");
    
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    const io = req.app.get("io");
    if (io) io.emit("books_updated");

    res.json({ message: "Book removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
