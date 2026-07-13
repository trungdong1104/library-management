import Book from "../models/Book.js";

export const getBooks = async (req, res) => {
  try {
    const { search, category, publisher, minRating } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (publisher) filter.publisher = { $regex: publisher, $options: "i" };
    if (minRating) filter.averageRating = { $gte: Number(minRating) };
    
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

    const books = await Book.find(filter).sort(sortObj);
    res.json(books);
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
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ message: "Book deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
