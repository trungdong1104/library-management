import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Html5QrcodeScanner } from "html5-qrcode";
import { getCoverUrl } from "../utils/imageHelper";
import { BOOK_CATEGORIES } from "../utils/categories";

export default function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [publisher, setPublisher] = useState("");
  const [minRating, setMinRating] = useState("");
  const [sort, setSort] = useState("newest");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const [message, setMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;
  const { user } = useAuth();
  const navigate = useNavigate();
  const canManage = user?.role === "admin" || user?.role === "librarian";

  const fetchBooks = async (query = "", cat = "", pub = "", rat = "", srt = "newest") => {
    let url = "/books?";
    if (query) url += `search=${query}&`;
    if (cat) url += `category=${cat}&`;
    if (pub) url += `publisher=${pub}&`;
    if (rat) url += `minRating=${rat}&`;
    if (srt) url += `sort=${srt}&`;
    const res = await api.get(url);
    setBooks(res.data);
    setCurrentPage(1); // Reset to page 1 on new search/fetch
  };

  useEffect(() => { fetchBooks("", "", "", "", "newest"); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchBooks(search, category, publisher, minRating, sort); };

  useEffect(() => {
    let scanner = null;
    if (showScanner) {
      scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: { width: 250, height: 150 } }, false);
      scanner.render(
        (decodedText) => {
          scanner.clear();
          setShowScanner(false);
          setSearch(decodedText);
          fetchBooks(decodedText, category, publisher, minRating);
          setMessage({ type: "success", text: `Đã quét thành công mã ISBN: ${decodedText}` });
        },
        (errorMessage) => {
          // ignore scan errors (they happen constantly when no barcode is in frame)
        }
      );
    }
    return () => {
      if (scanner) {
        scanner.clear().catch(err => console.error(err));
      }
    };
  }, [showScanner]);

  const handleBorrow = async (bookId) => {
    setMessage(null);
    try {
      await api.post("/borrows", { bookId });
      setMessage({ type: "success", text: "Mượn sách thành công." });
      fetchBooks(search, category);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Mượn sách thất bại." });
    }
  };

  const handleDelete = async (bookId, title) => {
    if (!window.confirm(`Xóa sách "${title}"?`)) return;
    try {
      await api.delete(`/books/${bookId}`);
      setMessage({ type: "success", text: "Đã xóa sách." });
      fetchBooks(search, category);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Xóa thất bại." });
    }
  };

  return (
    <>
      <div className="hero-banner">
        <h1 className="hero-title">Xin chào, {user?.name || "bạn"}!</h1>
        <p className="hero-subtitle">
          "Một cuốn sách hay thực sự hay sẽ dạy tôi nhiều điều hơn là chỉ đọc nó. 
          Tôi phải nhanh chóng đặt nó xuống, và bắt đầu sống theo những gì nó gợi ý." - Henry David Thoreau
        </p>
      </div>

      <div className="section-header">
        <div>
          <h2 className="section-title">Khám phá Thư viện</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>{books.length} đầu sách đang chờ đón bạn</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-end" }}>
          <div style={{ display: "flex", gap: 16 }}>
            <form className="search-bar" onSubmit={handleSearch}>
              <select 
                value={category} 
                onChange={(e) => {
                  setCategory(e.target.value);
                  fetchBooks(search, e.target.value, publisher, minRating, sort);
                }}
                style={{ border: "none", background: "transparent", outline: "none", fontSize: "14px", fontWeight: 500, color: "var(--text-main)", paddingRight: 8, borderRight: "1px solid var(--border-light)", marginRight: 8, cursor: "pointer" }}
              >
                <option value="">Tất cả thể loại</option>
                {BOOK_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <input placeholder="Tìm sách, tác giả..." value={search} onChange={(e) => setSearch(e.target.value)} />
              
              {canManage && (
                <button 
                  type="button" 
                  onClick={() => setShowScanner(true)}
                  title="Quét mã vạch (ISBN)"
                  style={{ background: "none", border: "none", padding: "0 8px", cursor: "pointer", fontSize: 18 }}
                >
                  📷
                </button>
              )}
              
              <button type="submit">Tìm</button>
            </form>
            
            <button 
              className="btn btn-ghost" 
              style={{ border: "1px solid var(--border-light)" }}
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              Lọc nâng cao {showAdvanced ? "▲" : "▼"}
            </button>

            {canManage && (
              <button className="btn btn-primary" onClick={() => navigate("/books/add")}>+ Thêm sách</button>
            )}
          </div>
          
          {showAdvanced && (
            <div style={{ background: "var(--bg-card)", padding: 16, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", display: "flex", gap: 16, width: "100%", maxWidth: 600, animation: "fadeIn 0.2s" }}>
              <div className="field" style={{ flex: 1, margin: 0 }}>
                <label style={{ fontSize: 13, marginBottom: 4 }}>Nhà xuất bản</label>
                <input 
                  placeholder="Nhập tên NXB..." 
                  value={publisher} 
                  onChange={(e) => setPublisher(e.target.value)} 
                  onBlur={() => fetchBooks(search, category, publisher, minRating, sort)}
                />
              </div>
              <div className="field" style={{ flex: 1, margin: 0 }}>
                <label style={{ fontSize: 13, marginBottom: 4 }}>Đánh giá sao tối thiểu</label>
                <select 
                  value={minRating} 
                  onChange={(e) => {
                    setMinRating(e.target.value);
                    fetchBooks(search, category, publisher, e.target.value, sort);
                  }}
                >
                  <option value="">Mọi đánh giá</option>
                  <option value="5">Từ 5 sao</option>
                  <option value="4">Từ 4 sao trở lên</option>
                  <option value="3">Từ 3 sao trở lên</option>
                  <option value="2">Từ 2 sao trở lên</option>
                  <option value="1">Từ 1 sao trở lên</option>
                </select>
              </div>
              <div className="field" style={{ flex: 1, margin: 0 }}>
                <label style={{ fontSize: 13, marginBottom: 4 }}>Sắp xếp theo</label>
                <select 
                  value={sort} 
                  onChange={(e) => {
                    setSort(e.target.value);
                    fetchBooks(search, category, publisher, minRating, e.target.value);
                  }}
                >
                  <option value="newest">Sách mới nhất</option>
                  <option value="az">Tên sách (A-Z)</option>
                  <option value="za">Tên sách (Z-A)</option>
                  <option value="rating">Đánh giá cao nhất</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {message && (
        <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>
          {message.text}
        </div>
      )}

      {books.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <p className="empty-state-title">Chưa có sách nào</p>
          <p>{canManage ? "Bắt đầu bằng cách thêm sách mới vào hệ thống." : "Thư viện hiện chưa có sách nào trong danh mục này."}</p>
        </div>
      ) : (
        <>
          <div className="books-grid">
            {books.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE).map(book => (
              <div className="book-card" key={book._id}>
              <div className="book-card-cover" onClick={() => navigate(`/books/${book._id}`)}>
                {book.coverImage ? (
                  <img src={getCoverUrl(book.coverImage)} alt={book.title} />
                ) : (
                  <span className="book-card-cover-placeholder">?</span>
                )}
              </div>
              <div className="book-card-content">
                {book.category && <div className="book-card-category">{book.category}</div>}
                <div className="book-card-title" onClick={() => navigate(`/books/${book._id}`)}>{book.title}</div>
                <div className="book-card-author">{book.author}</div>
                
                <div className="book-card-footer">
                  <span className={`badge ${book.availableCopies < 1 ? "badge-low" : "badge-ok"}`}>
                    Còn {book.availableCopies}/{book.totalCopies}
                  </span>
                  
                  <div style={{ display: "flex", gap: 8 }}>
                    {!canManage && (
                      <button 
                        className="btn btn-sm btn-accent" 
                        onClick={() => handleBorrow(book._id)} 
                        disabled={book.availableCopies < 1}
                        title="Mượn sách này"
                      >
                        Mượn
                      </button>
                    )}
                    {canManage && (
                      <>
                        <button className="btn btn-sm btn-ghost" onClick={() => navigate(`/books/edit/${book._id}`)}>Sửa</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(book._id, book.title)}>Xóa</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          </div>
          
          {books.length > ITEMS_PER_PAGE && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginTop: 40, marginBottom: 40 }}>
              <button 
                className="btn btn-ghost" 
                disabled={currentPage === 1} 
                onClick={() => setCurrentPage(p => p - 1)}
              >
                ← Trang trước
              </button>
              <span style={{ fontWeight: 500, color: "var(--text-main)" }}>
                Trang {currentPage} / {Math.ceil(books.length / ITEMS_PER_PAGE)}
              </span>
              <button 
                className="btn btn-ghost" 
                disabled={currentPage === Math.ceil(books.length / ITEMS_PER_PAGE)} 
                onClick={() => setCurrentPage(p => p + 1)}
              >
                Trang sau →
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal Quét Mã Vạch */}
      {showScanner && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500, boxShadow: "var(--shadow-xl)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: "var(--text-main)" }}>Quét mã vạch (ISBN)</h3>
              <button onClick={() => setShowScanner(false)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "var(--text-muted)" }}>✕</button>
            </div>
            
            <div id="reader" style={{ width: "100%" }}></div>
            
            <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "var(--text-muted)" }}>
              Hãy đưa mã vạch của sách (ISBN) vào khung hình. Trình duyệt có thể sẽ yêu cầu quyền truy cập Camera của bạn.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
