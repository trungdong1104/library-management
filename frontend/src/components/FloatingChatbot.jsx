import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { getCoverUrl } from "../utils/imageHelper";

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Xin chào! Tôi là Thủ thư AI. Bạn đang muốn tìm sách gì hôm nay?", books: [] }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("openChatbot", handleOpen);
    return () => window.removeEventListener("openChatbot", handleOpen);
  }, []);

  const handleBorrow = async (bookId) => {
    try {
      await api.post("/borrows", { bookId });
      alert("Mượn sách thành công!");
      // Update local copies count
      setMessages(messages.map(msg => ({
        ...msg,
        books: msg.books ? msg.books.map(b => b._id === bookId ? { ...b, availableCopies: b.availableCopies - 1 } : b) : []
      })));
    } catch (err) {
      alert(err.response?.data?.message || "Mượn sách thất bại.");
    }
  };

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    
    // Add user message to UI
    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setLoading(true);

    try {
      // Prepare API format
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      
      const res = await api.post("/recommendations", { messages: apiMessages });
      
      const aiResponse = res.data;
      setMessages([...newMessages, { 
        role: "assistant", 
        content: aiResponse.recommendation, 
        books: aiResponse.books || [] 
      }]);
    } catch (err) {
      setMessages([...newMessages, { 
        role: "assistant", 
        content: "Xin lỗi, tôi đang gặp sự cố kết nối. Vui lòng thử lại sau nhé." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const userMsg = input.trim();
    if (!userMsg) return;
    setInput("");
    sendMessage(userMsg);
  };

  const handleSuggestion = (text) => {
    sendMessage(text);
  };

  if (!isOpen) {
    return (
      <button className="chatbot-toggle-btn" onClick={() => setIsOpen(true)}>
        🤖
      </button>
    );
  }

  return (
    <div className="chatbot-window">
      <div className="chatbot-header">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 20 }}>🤖</span>
          <strong>Thủ thư AI</strong>
        </div>
        <button onClick={() => setIsOpen(false)} style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", fontSize: 18 }}>
          ✖
        </button>
      </div>

      <div className="chatbot-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.role === "user" ? "user" : "ai"}`}>
            <div className="bubble">
              {msg.content}
            </div>
            {msg.books && msg.books.length > 0 && (
              <div className="chat-books">
                {msg.books.map(book => (
                  <div key={book._id} className="chat-book-card">
                    <div className="chat-book-thumb" onClick={() => navigate(`/books/${book._id}`)}>
                      {book.coverImage ? (
                        <img src={getCoverUrl(book.coverImage)} alt={book.title} />
                      ) : (
                        <span>T</span>
                      )}
                    </div>
                    <div className="chat-book-info">
                      <div className="title" onClick={() => navigate(`/books/${book._id}`)}>{book.title}</div>
                      <div className="author">{book.author}</div>
                      <div className="price" style={{ color: "var(--warning)", fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                        {book.price ? `${book.price.toLocaleString("vi-VN")}đ` : "Miễn phí"}
                      </div>
                      <div className="actions">
                        <span className={`badge ${book.availableCopies < 1 ? "badge-low" : "badge-ok"}`} style={{ padding: "2px 6px", fontSize: 10 }}>
                          Còn {book.availableCopies}
                        </span>
                        <div style={{ display: "flex", gap: 4 }}>
                          <button className="btn btn-sm btn-ghost" style={{ padding: "2px 6px", fontSize: 11 }} onClick={() => navigate(`/books/${book._id}`)}>Xem</button>
                          <button className="btn btn-sm btn-success" style={{ padding: "2px 6px", fontSize: 11 }} onClick={() => handleBorrow(book._id)} disabled={book.availableCopies < 1}>Mượn</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="chat-message ai">
            <div className="bubble loading">Đang suy nghĩ...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {messages.length === 1 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "0 16px 12px" }}>
          {["Sách văn học mới nhất?", "Có sách nào về lịch sử hay không?", "Gợi ý sách lập trình cơ bản"].map((sug, i) => (
            <button 
              key={i} 
              onClick={() => handleSuggestion(sug)}
              style={{
                background: "var(--primary-light)",
                color: "var(--primary)",
                border: "1px solid var(--primary)",
                borderRadius: "16px",
                padding: "6px 12px",
                fontSize: "12px",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              {sug}
            </button>
          ))}
        </div>
      )}

      <form className="chatbot-input" onSubmit={handleSubmit}>
        <input 
          type="text" 
          placeholder="Nhập tin nhắn..." 
          value={input} 
          onChange={e => setInput(e.target.value)} 
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>Gửi</button>
      </form>
    </div>
  );
}
