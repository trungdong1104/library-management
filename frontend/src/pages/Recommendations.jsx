import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { getCoverUrl } from "../utils/imageHelper";
import { useAuth } from "../context/AuthContext";

export default function Recommendations() {
  const [preference, setPreference] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user?.role === "admin" || user?.role === "librarian";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setResult(null); setMessage(null);
    setLoading(true);
    try {
      const res = await api.post("/recommendations", { preference });
      // Backend now returns { recommendation: "message", books: [...] }
      setResult({
        message: res.data.recommendation,
        books: res.data.books || []
      });
    } catch (err) {
      setError(err.response?.data?.message || "Có lỗi xảy ra, thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async (bookId) => {
    setMessage(null);
    try {
      await api.post("/borrows", { bookId });
      setMessage({ type: "success", text: "Mượn sách thành công." });
      // Update local state to decrement copies visually
      if (result && result.books) {
        setResult({
          ...result,
          books: result.books.map(b => 
            b._id === bookId ? { ...b, availableCopies: b.availableCopies - 1 } : b
          )
        });
      }
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Mượn sách thất bại." });
    }
  };

  return (
    <div>
      <main  >
        <div className="page-head">
          <div>
            <h1 className="page-title">Gợi ý sách thông minh ✨</h1>
            <p className="page-sub">Trí tuệ nhân tạo sẽ phân tích yêu cầu để tìm ra cuốn sách hoàn hảo nhất</p>
          </div>
        </div>

        <div className="form-card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Bạn muốn đọc sách về chủ đề gì?</label>
              <textarea
                value={preference}
                onChange={(e) => setPreference(e.target.value)}
                rows={3}
                placeholder="Ví dụ: Tôi muốn đọc sách về kỹ năng sống, hoặc sách khoa học viễn tưởng, hoặc tiểu thuyết tình cảm..."
                required
              />
            </div>
            <button type="submit" className="btn btn-accent" disabled={loading}>
              {loading ? "✨ Đang phân tích..." : "Nhận gợi ý ngay"}
            </button>
          </form>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && (
          <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`}>
            {message.text}
          </div>
        )}

        {result && (
          <div className="form-card" style={{ padding: "32px 24px" }}>
            <p className="form-section-title" style={{ fontSize: 16 }}>Gợi ý từ AI 🤖</p>
            <div style={{ lineHeight: 1.6, color: "var(--text-main)", whiteSpace: "pre-wrap", fontSize: 15, marginBottom: 24 }}>
              {result.message}
            </div>

            {result.books && result.books.length > 0 ? (
              <div className="catalog">
                <div className="catalog-row head" style={{ gridTemplateColumns: "52px 1fr 180px 100px 100px" }}>
                  <span></span>
                  <span>Tên sách</span>
                  <span>Tác giả</span>
                  <span>Còn lại</span>
                  <span></span>
                </div>
                {result.books.map((book) => (
                  <div className="catalog-row" key={book._id} style={{ gridTemplateColumns: "52px 1fr 180px 100px 100px" }}>
                    <div
                      onClick={() => navigate(`/books/${book._id}`)}
                      style={{
                        width: 36, height: 50, borderRadius: 3, overflow: "hidden", cursor: "pointer",
                        background: "linear-gradient(135deg, var(--primary), var(--accent))",
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      }}
                    >
                      {book.coverImage ? (
                        <img src={getCoverUrl(book.coverImage)} alt={book.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <span style={{ color: "#fff", fontSize: 14, fontFamily: "var(--font-display)" }}>T</span>
                      )}
                    </div>
                    <div>
                      <div className="book-title" onClick={() => navigate(`/books/${book._id}`)} style={{ cursor: "pointer" }}>
                        {book.title}
                      </div>
                      {book.category && <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{book.category}</div>}
                    </div>
                    <span className="book-author">{book.author}</span>
                    <span>
                      <span className={`badge ${book.availableCopies < 1 ? "badge-low" : "badge-ok"}`}>
                        {book.availableCopies}
                      </span>
                    </span>
                    <div className="row-actions">
                      {!canManage && (
                        <button className="btn btn-success btn-sm" onClick={() => handleBorrow(book._id)} disabled={book.availableCopies < 1}>
                          Mượn
                        </button>
                      )}
                      <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/books/${book._id}`)}>Chi tiết</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: "40px 20px" }}>
                <p>AI không tìm thấy cuốn sách nào hoàn toàn khớp với thư viện hiện tại.</p>
              </div>
            )}
          </div>
        )}

        {!result && !loading && (
          <div className="empty-state">
            <div className="empty-state-icon">🤖</div>
            <p className="empty-state-title">AI sẵn sàng tư vấn</p>
            <p>Nhập sở thích hoặc thể loại sách bạn muốn đọc, AI sẽ gợi ý các cuốn sách phù hợp nhất từ thư viện.</p>
          </div>
        )}
      </main>
    </div>
  );
}

