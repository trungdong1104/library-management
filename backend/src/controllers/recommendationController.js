import Book from "../models/Book.js";
import dotenv from "dotenv";
dotenv.config();

export const getRecommendations = async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "Thiếu lịch sử tin nhắn" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return res.json({
        recommendation: "Hệ thống chưa được cấu hình GEMINI_API_KEY. Vui lòng thêm khóa kết nối vào file .env ở thư mục backend để tôi có thể suy nghĩ nhé!",
        books: []
      });
    }

    // Lấy tối đa 50 cuốn sách để làm ngữ cảnh
    const books = await Book.find({ availableCopies: { $gt: 0 } })
      .select("_id title author category price description")
      .limit(50);

    const bookList = books.map(b =>
      `ID: ${b._id.toString()} | Tựa: "${b.title}" | Tác giả: ${b.author} | Thể loại: ${b.category || "Chưa phân loại"} | Giá: ${b.price > 0 ? b.price.toLocaleString("vi-VN") + 'đ' : 'Miễn phí'} | Mô tả: ${b.description ? b.description.substring(0, 150).replace(/\n/g, ' ') + '...' : 'Không có'}`
    ).join("\n");

    const systemInstruction = `Bạn là "Thủ thư AI", một trợ lý ảo thân thiện, thông minh và nhiệt tình của hệ thống thư viện.
Nhiệm vụ của bạn là trò chuyện với độc giả, giải đáp thắc mắc và gợi ý sách khi được yêu cầu.

Danh sách sách hiện có trong thư viện:
${bookList}

HƯỚNG DẪN BẮT BUỘC:
1. Giao tiếp tự nhiên, thân thiện và thấu hiểu. Bạn có thể trò chuyện đủ thứ với khách hàng.
2. Nếu người dùng muốn tìm sách, hãy phân tích yêu cầu và tìm ra tối đa 5 cuốn phù hợp nhất từ danh sách trên.
3. Giải thích ngắn gọn vì sao bạn đề xuất cuốn sách đó.
4. BẠN PHẢI TRẢ VỀ KẾT QUẢ DƯỚI DẠNG JSON hợp lệ với cấu trúc sau:
{
  "message": "Câu trả lời của bạn gửi đến người dùng",
  "bookIds": ["id_sách_1", "id_sách_2"] 
}
Lưu ý: bookIds là mảng chứa chính xác ID của sách. Nếu không có sách phù hợp hoặc chỉ là trò chuyện thông thường, hãy để bookIds là [] mảng rỗng.`;

    // Chuyển đổi lịch sử tin nhắn sang định dạng của Gemini
    const geminiMessages = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        },
        contents: geminiMessages,
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json",
        }
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Lỗi từ Gemini API");
    }

    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    let parsedData = { message: "Có lỗi xảy ra khi xử lý phản hồi.", bookIds: [] };
    try {
      parsedData = JSON.parse(textResponse);
    } catch (e) {
      console.error("Failed to parse JSON from Gemini:", textResponse);
      parsedData.message = textResponse; // Fallback
    }

    const recommendedBooks = await Book.find({ _id: { $in: parsedData.bookIds || [] } });

    res.json({ 
      recommendation: parsedData.message || "Đây là các cuốn sách phù hợp với bạn:", 
      books: recommendedBooks 
    });

  } catch (err) {
    console.error("Gemini API error:", err.message);
    res.status(500).json({ message: "Lỗi hệ thống AI: " + err.message });
  }
};
