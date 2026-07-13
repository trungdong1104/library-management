import mongoose from "mongoose";
import dotenv from "dotenv";
import Book from "./models/Book.js";

dotenv.config();

// Ảnh bìa từ Open Library (miễn phí, không cần API key)
const books = [
  { title: "Đắc Nhân Tâm", author: "Dale Carnegie", isbn: "978-604-1-00001", category: "Kỹ năng sống", description: "Cuốn sách kinh điển về nghệ thuật giao tiếp và ứng xử với mọi người xung quanh.", totalCopies: 5, publishedYear: 1936, publisher: "NXB Tổng hợp TP.HCM", coverImage: "https://covers.openlibrary.org/b/id/8739161-L.jpg" },
  { title: "Nhà Giả Kim", author: "Paulo Coelho", isbn: "978-604-1-00002", category: "Tiểu thuyết", description: "Hành trình theo đuổi giấc mơ của chàng trai chăn cừu Santiago.", totalCopies: 4, publishedYear: 1988, publisher: "NXB Hội Nhà Văn", coverImage: "https://covers.openlibrary.org/b/id/8479920-L.jpg" },
  { title: "Sapiens: Lược Sử Loài Người", author: "Yuval Noah Harari", isbn: "978-604-1-00003", category: "Lịch sử", description: "Tổng quan về lịch sử nhân loại từ thời đồ đá đến hiện đại.", totalCopies: 3, publishedYear: 2011, publisher: "NXB Tri Thức", coverImage: "https://covers.openlibrary.org/b/id/12467018-L.jpg" },
  { title: "Tư Duy Nhanh Và Chậm", author: "Daniel Kahneman", isbn: "978-604-1-00004", category: "Tâm lý học", description: "Khám phá hai hệ thống tư duy của con người và cách chúng ảnh hưởng đến quyết định.", totalCopies: 3, publishedYear: 2011, publisher: "NXB Lao Động", coverImage: "https://covers.openlibrary.org/b/id/8549687-L.jpg" },
  { title: "Cây Cam Ngọt Của Tôi", author: "José Mauro de Vasconcelos", isbn: "978-604-1-00005", category: "Tiểu thuyết", description: "Câu chuyện cảm động về tuổi thơ của cậu bé Zezé.", totalCopies: 6, publishedYear: 1968, publisher: "NXB Hội Nhà Văn", coverImage: "https://covers.openlibrary.org/b/id/10519865-L.jpg" },
  { title: "Atomic Habits", author: "James Clear", isbn: "978-604-1-00006", category: "Kỹ năng sống", description: "Phương pháp xây dựng thói quen tốt và loại bỏ thói quen xấu hiệu quả.", totalCopies: 4, publishedYear: 2018, publisher: "NXB Lao Động", coverImage: "https://covers.openlibrary.org/b/id/10965831-L.jpg" },
  { title: "Hoàng Tử Bé", author: "Antoine de Saint-Exupéry", isbn: "978-604-1-00007", category: "Thiếu nhi", description: "Câu chuyện triết lý về tình bạn và cuộc sống qua góc nhìn của hoàng tử bé.", totalCopies: 7, publishedYear: 1943, publisher: "NXB Văn Học", coverImage: "https://covers.openlibrary.org/b/id/8358502-L.jpg" },
  { title: "Harry Potter và Hòn Đá Phù Thủy", author: "J.K. Rowling", isbn: "978-604-1-00008", category: "Thiếu nhi", description: "Cuộc phiêu lưu đầu tiên của cậu bé phù thủy Harry Potter tại trường Hogwarts.", totalCopies: 8, publishedYear: 1997, publisher: "NXB Trẻ", coverImage: "https://covers.openlibrary.org/b/id/10110415-L.jpg" },
  { title: "Tôi Tài Giỏi, Bạn Cũng Thế", author: "Adam Khoo", isbn: "978-604-1-00009", category: "Kỹ năng sống", description: "Bí quyết học tập và thành công của thiên tài Adam Khoo dành cho học sinh.", totalCopies: 5, publishedYear: 2005, publisher: "NXB Phụ Nữ", coverImage: "https://covers.openlibrary.org/b/id/6420034-L.jpg" },
  { title: "Bố Già", author: "Mario Puzo", isbn: "978-604-1-00010", category: "Tiểu thuyết", description: "Câu chuyện về gia đình mafia Corleone huyền thoại nước Mỹ.", totalCopies: 3, publishedYear: 1969, publisher: "NXB Văn Học", coverImage: "https://covers.openlibrary.org/b/id/9257670-L.jpg" },
  { title: "Clean Code", author: "Robert C. Martin", isbn: "978-604-1-00011", category: "Công nghệ", description: "Hướng dẫn viết code sạch, dễ đọc và chuyên nghiệp cho lập trình viên.", totalCopies: 4, publishedYear: 2008, publisher: "NXB Thông Tin", coverImage: "https://covers.openlibrary.org/b/id/8621059-L.jpg" },
  { title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "978-604-1-00012", category: "Tiểu thuyết", description: "Bi kịch về giấc mơ Mỹ trong thời kỳ Jazz Age những năm 1920.", totalCopies: 3, publishedYear: 1925, publisher: "NXB Văn Học", coverImage: "https://covers.openlibrary.org/b/id/8432688-L.jpg" },
  { title: "Dune", author: "Frank Herbert", isbn: "978-604-1-00013", category: "Khoa học viễn tưởng", description: "Sử thi khoa học viễn tưởng về hành tinh sa mạc Arrakis và gia tộc Atreides.", totalCopies: 2, publishedYear: 1965, publisher: "NXB Văn Học", coverImage: "https://covers.openlibrary.org/b/id/9916214-L.jpg" },
  { title: "Mắt Biếc", author: "Nguyễn Nhật Ánh", isbn: "978-604-1-00014", category: "Tiểu thuyết", description: "Chuyện tình buồn của Ngạn và Hà Lan qua những tháng năm tuổi trẻ.", totalCopies: 6, publishedYear: 1990, publisher: "NXB Trẻ", coverImage: "https://covers.openlibrary.org/b/id/12458793-L.jpg" },
  { title: "Cho Tôi Xin Một Vé Đi Tuổi Thơ", author: "Nguyễn Nhật Ánh", isbn: "978-604-1-00015", category: "Tiểu thuyết", description: "Hành trình trở về tuổi thơ đầy ắp kỷ niệm và những trò chơi ngây thơ.", totalCopies: 5, publishedYear: 2008, publisher: "NXB Trẻ", coverImage: "https://covers.openlibrary.org/b/id/10290330-L.jpg" },
  { title: "Số Đỏ", author: "Vũ Trọng Phụng", isbn: "978-604-1-00016", category: "Tiểu thuyết", description: "Tiểu thuyết trào phúng kinh điển phê phán xã hội Việt Nam đầu thế kỷ 20.", totalCopies: 4, publishedYear: 1936, publisher: "NXB Văn Học", coverImage: "https://covers.openlibrary.org/b/id/8294483-L.jpg" },
  { title: "Lập Trình Python Cơ Bản", author: "Eric Matthes", isbn: "978-604-1-00017", category: "Công nghệ", description: "Hướng dẫn lập trình Python từ cơ bản đến nâng cao kèm bài tập thực hành.", totalCopies: 5, publishedYear: 2015, publisher: "NXB Thông Tin", coverImage: "https://covers.openlibrary.org/b/id/8571525-L.jpg" },
  { title: "Tắt Đèn", author: "Ngô Tất Tố", isbn: "978-604-1-00018", category: "Tiểu thuyết", description: "Hiện thực cuộc sống nông dân Việt Nam trước Cách mạng tháng Tám.", totalCopies: 3, publishedYear: 1937, publisher: "NXB Văn Học", coverImage: "https://covers.openlibrary.org/b/id/8775133-L.jpg" },
  { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", isbn: "978-604-1-00019", category: "Tâm lý học", description: "Phân tích sâu về cách não bộ con người đưa ra quyết định trong cuộc sống.", totalCopies: 3, publishedYear: 2011, publisher: "NXB Lao Động", coverImage: "https://covers.openlibrary.org/b/id/8549687-L.jpg" },
  { title: "The Pragmatic Programmer", author: "Andrew Hunt", isbn: "978-604-1-00020", category: "Công nghệ", description: "Cẩm nang nghề lập trình viên chuyên nghiệp từ kinh nghiệm thực tiễn.", totalCopies: 3, publishedYear: 1999, publisher: "NXB Thông Tin", coverImage: "https://covers.openlibrary.org/b/id/8621060-L.jpg" },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    await Book.deleteMany({});
    console.log("Đã xóa sách cũ");

    const created = await Book.insertMany(
      books.map((b) => ({ ...b, availableCopies: b.totalCopies }))
    );
    console.log(`✅ Đã thêm ${created.length} cuốn sách mẫu (kèm ảnh bìa)`);
  } catch (err) {
    console.error("Lỗi:", err.message);
  } finally {
    mongoose.disconnect();
  }
};

seed();
