import Book from "../models/Book.js";
import dotenv from "dotenv";
dotenv.config();

export const getRecommendations = async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "Thiếu lịch sử tin nhắn" });
    }

    // Fetch a sample of books (up to 50) including price and description
    const books = await Book.find({ availableCopies: { $gt: 0 } })
      .select("_id title author category price description")
      .limit(50);

    const bookList = books.map(b =>
      `ID: ${b._id.toString()} | Tựa: "${b.title}" | Tác giả: ${b.author} | Thể loại: ${b.category || "Chưa phân loại"} | Giá: ${b.price > 0 ? b.price.toLocaleString("vi-VN") + 'đ' : 'Miễn phí'} | Mô tả: ${b.description ? b.description.substring(0, 150).replace(/\n/g, ' ') + '...' : 'Không có'}`
    ).join("\n");

    const prompt = `Bạn là "Thủ thư AI", một trợ lý ảo thân thiện, thông minh và nhiệt tình của hệ thống thư viện.
Nhiệm vụ của bạn là trò chuyện với độc giả, giải đáp thắc mắc và gợi ý sách khi được yêu cầu.

Danh sách sách hiện có (kèm giá tiền và mô tả ngắn):
${bookList}

HƯỚNG DẪN QUAN TRỌNG:
1. Trò chuyện tự nhiên, thấu hiểu cảm xúc và nhu cầu của người dùng (ví dụ: đang buồn cần sách chữa lành, tìm sách rẻ dưới 100k, ...).
2. Nếu người dùng muốn tìm sách, hãy phân tích Mô tả, Giá tiền và Thể loại để chọn ra TỐI ĐA 5 cuốn phù hợp nhất từ danh sách trên.
3. Giải thích ngắn gọn vì sao bạn đề xuất cuốn sách đó.
4. BẮT BUỘC TRẢ VỀ CHỈ MỘT CHUỖI JSON ĐÚNG ĐỊNH DẠNG (KHÔNG chứa markdown, KHÔNG có text thừa) với cấu trúc sau:
{
  "message": "Câu trả lời của bạn, tư vấn và giải thích vì sao chọn sách (tiếng Việt)",
  "bookIds": ["id_sách_1", "id_sách_2"] // Mảng chứa các ID sách, để trống [] nếu không có sách phù hợp hoặc chỉ trò chuyện
}`;

    const apiMessages = [
      { role: "system", content: prompt },
      ...messages
    ];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: apiMessages,
        temperature: 0.7,
        max_tokens: 1024,
        response_format: { type: "json_object" }
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(JSON.stringify(data));
    }

    let parsedData = { message: "Không có gợi ý.", bookIds: [] };
    const text = data.choices?.[0]?.message?.content || "";
    try {
      parsedData = JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse JSON from AI", text);
    }

    const recommendedBooks = await Book.find({ _id: { $in: parsedData.bookIds || [] } });

    res.json({ 
      recommendation: parsedData.message || "Đây là các cuốn sách phù hợp với bạn:", 
      books: recommendedBooks 
    });
  } catch (err) {
    console.error("Groq error:", err.message);
    res.status(500).json({ message: err.message });
  }
};
