import mongoose from "mongoose";
import dotenv from "dotenv";
import Book from "./models/Book.js";

dotenv.config();

const adjectives = ["Bí ẩn", "Huyền thoại", "Kỳ diệu", "Tối thượng", "Vĩ đại", "Vô tận", "Đỉnh cao", "Thần tốc", "Toàn diện", "Thực chiến"];
const nouns = ["Hành trình", "Bí quyết", "Sức mạnh", "Nghệ thuật", "Khoa học", "Triết lý", "Khám phá", "Kỷ nguyên", "Thế giới", "Chìa khóa"];
const topics = ["Tâm lý học", "Tài chính", "Lập trình", "Giao tiếp", "Vũ trụ", "Lịch sử", "Lãnh đạo", "Marketing", "Trí tuệ nhân tạo", "Hạnh phúc"];
const categories = ["Kỹ năng sống", "Khoa học", "Kinh tế", "Công nghệ", "Tâm lý học", "Phát triển bản thân", "Lịch sử", "Triết học"];
const authors = ["Nguyễn Văn A", "Trần Thị B", "John Doe", "Jane Smith", "Alan Turing", "Elon Musk", "Ngô Tất Tố", "Nam Cao", "Dale Carnegie", "Stephen Hawking"];
const coverImages = [
  "https://covers.openlibrary.org/b/id/8739161-L.jpg",
  "https://covers.openlibrary.org/b/id/8479920-L.jpg",
  "https://covers.openlibrary.org/b/id/12467018-L.jpg",
  "https://covers.openlibrary.org/b/id/8549687-L.jpg",
  "https://covers.openlibrary.org/b/id/10519865-L.jpg",
  "https://covers.openlibrary.org/b/id/10965831-L.jpg",
  "https://covers.openlibrary.org/b/id/8358502-L.jpg",
  "https://covers.openlibrary.org/b/id/10110415-L.jpg",
  "https://covers.openlibrary.org/b/id/6420034-L.jpg",
  "https://covers.openlibrary.org/b/id/9257670-L.jpg"
];

const generateRandomBook = (index) => {
  const title = `${nouns[Math.floor(Math.random() * nouns.length)]} ${topics[Math.floor(Math.random() * topics.length)]} ${adjectives[Math.floor(Math.random() * adjectives.length)]}`;
  const author = authors[Math.floor(Math.random() * authors.length)];
  const category = categories[Math.floor(Math.random() * categories.length)];
  const coverImage = coverImages[Math.floor(Math.random() * coverImages.length)];
  const totalCopies = Math.floor(Math.random() * 10) + 1;
  const publishedYear = 1990 + Math.floor(Math.random() * 34); // 1990 to 2024
  
  return {
    title: `${title} (Tập ${index})`,
    author: author,
    isbn: `978-999-${Math.floor(Math.random() * 1000000)}`,
    category: category,
    description: `Cuốn sách khám phá những góc nhìn mới mẻ về ${category.toLowerCase()}. Tác giả ${author} sẽ dẫn dắt người đọc qua từng chương đầy thú vị và hữu ích.`,
    totalCopies: totalCopies,
    availableCopies: totalCopies,
    publishedYear: publishedYear,
    publisher: "NXB Tổng Hợp",
    coverImage: coverImage
  };
};

const seedMore = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const newBooks = [];
    for (let i = 1; i <= 100; i++) {
      newBooks.push(generateRandomBook(i));
    }

    const created = await Book.insertMany(newBooks);
    console.log(`✅ Đã thêm thành công ${created.length} cuốn sách mới vào CSDL!`);
  } catch (err) {
    console.error("Lỗi:", err.message);
  } finally {
    mongoose.disconnect();
  }
};

seedMore();
