import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import cartService from "../services/cartService";
import { useAuth } from "../context/AuthContext";
import { Html5QrcodeScanner } from "html5-qrcode";
import { getCoverUrl } from "../utils/imageHelper";
import { BOOK_CATEGORIES } from "../utils/categories";
import FlashSale from "../components/FlashSale";
import BestSellers from "../components/BestSellers";
import LimitedEdition from "../components/LimitedEdition";
import socket from "../services/socket";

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
  const [totalPages, setTotalPages] = useState(1);
  const ITEMS_PER_PAGE = 8;
  const { user } = useAuth();
  const navigate = useNavigate();
  const canManage = user?.role === "admin" || user?.role === "librarian";

  const fetchBooks = async (query = "", cat = "", pub = "", rat = "", srt = "newest", page = 1) => {
    let url = `/books?page=${page}&limit=${ITEMS_PER_PAGE}&`;
    if (query) url += `search=${query}&`;
    if (cat) url += `category=${cat}&`;
    if (pub) url += `publisher=${pub}&`;
    if (rat) url += `minRating=${rat}&`;
    if (srt) url += `sort=${srt}&`;
    try {
      const res = await api.get(url);
      // Backend now returns { books, totalPages, currentPage }
      if (res.data.books) {
        setBooks(res.data.books);
        setTotalPages(res.data.totalPages);
        setCurrentPage(res.data.currentPage);
      } else {
        // Fallback if backend hasn't restarted yet
        setBooks(res.data);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => { 
    fetchBooks(search, category, publisher, minRating, sort, currentPage); 

    const onBooksUpdated = () => {
      fetchBooks(search, category, publisher, minRating, sort, currentPage);
    };

    socket.on("books_updated", onBooksUpdated);

    return () => {
      socket.off("books_updated", onBooksUpdated);
    };
  }, [search, category, publisher, minRating, sort, currentPage]);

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

  const handleAddToCart = async (bookId, action = 'borrow') => {
    if (!user) {
      alert("Bạn cần đăng nhập để thực hiện chức năng này!");
      navigate("/login");
      return;
    }
    setMessage(null);
    try {
      await cartService.addToCart(bookId, 1, action);
      setMessage({ type: "success", text: action === 'buy' ? "Đã thêm vào giỏ (Mua) thành công!" : "Đã thêm vào giỏ (Mượn) thành công!" });
      // Cập nhật giao diện ngay lập tức mà không cần tải lại trang
      setBooks(books.map(b => b._id === bookId ? { ...b, availableCopies: b.availableCopies - 1 } : b));
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi thêm vào giỏ." });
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
      {!canManage && (
        <div className="banner-system">
          <div className="banner-top-row">
            <div className="banner-main">
              {/* Thêm link ảnh chính của bạn vào src bên dưới */}
              <img src="/images/main_banner.png" alt="Main Banner" />
            </div>
            <div className="banner-side">
              <div className="banner-side-item">
                {/* Thêm link ảnh phụ 1 vào src bên dưới */}
                <img src="/images/side_banner_1.png" alt="Side Banner 1" />
              </div>
              <div className="banner-side-item">
                {/* Thêm link ảnh phụ 2 vào src bên dưới */}
                <img src="/images/side_banner_2.png" alt="Side Banner 2" />
              </div>
            </div>
          </div>
          <div className="banner-bottom-row">
            <div className="banner-bottom-item">
              {/* Thêm link ảnh nhỏ 1 vào src bên dưới */}
              <img src="/images/promo_banner_1.png" alt="Promo 1" />
            </div>
            <div className="banner-bottom-item">
              {/* Thêm link ảnh nhỏ 2 vào src bên dưới */}
              <img src="/images/promo_banner_2.png" alt="Promo 2" />
            </div>
            <div className="banner-bottom-item">
              {/* Thêm link ảnh nhỏ 3 vào src bên dưới */}
              <img src="/images/promo_banner_3.png" alt="Promo 3" />
            </div>
            <div className="banner-bottom-item">
              {/* Thêm link ảnh nhỏ 4 vào src bên dưới */}
              <img src="/images/promo_banner_4.png" alt="Promo 4" />
            </div>
          </div>
        </div>
      )}

      {!canManage && <FlashSale />}
      
      {!canManage && <LimitedEdition />}

      {!canManage && <BestSellers />}

      <div className="section-header">
        <div>
          <h2 className="section-title">Khám phá Thư viện</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>{books.length} đầu sách đang chờ đón bạn</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-end", maxWidth: "100%" }}>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "flex-end", width: "100%" }}>
            <form className="search-bar" onSubmit={(e) => { e.preventDefault(); fetchBooks(search, category, publisher, minRating, sort, 1); }}>
              <select 
                value={category} 
                onChange={(e) => {
                  setCategory(e.target.value);
                  fetchBooks(search, e.target.value, publisher, minRating, sort, 1);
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
                  onBlur={() => fetchBooks(search, category, publisher, minRating, sort, 1)}
                />
              </div>
              <div className="field" style={{ flex: 1, margin: 0 }}>
                <label style={{ fontSize: 13, marginBottom: 4 }}>Đánh giá sao tối thiểu</label>
                <select 
                  value={minRating} 
                  onChange={(e) => {
                    setMinRating(e.target.value);
                    fetchBooks(search, category, publisher, e.target.value, sort, 1);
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
                    fetchBooks(search, category, publisher, minRating, e.target.value, 1);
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
          {canManage ? (
            <div style={{ background: "var(--bg-card)", borderRadius: "var(--radius-lg)", overflowX: "auto", border: "1px solid var(--border-light)", boxShadow: "var(--shadow-sm)" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--bg-hover)", textAlign: "left", fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Bìa</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Tựa sách</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Tác giả</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Giá</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Thể loại</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Tồn kho</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)", textAlign: "right" }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book, index) => (
                    <tr key={book._id} style={{ borderBottom: "1px solid var(--border-light)", animation: `fadeInUp 0.2s ease-out ${index * 0.03}s backwards` }}>
                      <td style={{ padding: "6px 12px" }}>
                        {book.coverImage ? (
                          <img src={getCoverUrl(book.coverImage)} alt={book.title} style={{ width: 32, height: 46, objectFit: "cover", borderRadius: 4, boxShadow: "var(--shadow-sm)", display: "block" }} />
                        ) : (
                          <div style={{ width: 32, height: 46, background: "var(--bg-hover)", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: 16, border: "1px dashed var(--border-light)" }}>?</div>
                        )}
                      </td>
                      <td style={{ padding: "6px 12px", fontWeight: 600, color: "var(--text-main)", cursor: "pointer", maxWidth: 220, fontSize: 13 }} onClick={() => navigate(`/books/${book._id}`)}>
                        <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.title}</div>
                      </td>
                      <td style={{ padding: "6px 12px", color: "var(--text-muted)", fontSize: 13 }}>{book.author}</td>
                      <td style={{ padding: "6px 12px", fontWeight: 600, color: "var(--danger)" }}>{book.price ? `${book.price.toLocaleString("vi-VN")} ₫` : "—"}</td>
                      <td style={{ padding: "6px 12px" }}><span className="badge badge-ok" style={{ fontSize: 10, padding: "2px 6px", background: "var(--primary-light)", color: "var(--primary)" }}>{book.category}</span></td>
                      <td style={{ padding: "6px 12px" }}>
                        <span className={`badge ${book.availableCopies < 1 ? "badge-low" : "badge-ok"}`} style={{ fontSize: 11, padding: "2px 6px" }}>Còn {book.availableCopies}</span>
                      </td>
                      <td style={{ padding: "6px 12px", textAlign: "right" }}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button className="btn btn-sm btn-ghost" style={{ padding: "4px 8px", fontSize: 12 }} onClick={() => navigate(`/books/edit/${book._id}`)}>Sửa</button>
                          <button className="btn btn-sm btn-danger" style={{ padding: "4px 8px", fontSize: 12 }} onClick={() => handleDelete(book._id, book.title)}>Xóa</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="books-grid">
              {books.map(book => (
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
                  <div className="book-card-author" style={{ marginBottom: 8 }}>{book.author}</div>
                  
                  <div style={{ marginTop: "auto" }}>
                    {book.price > 0 && (
                      <div style={{ fontWeight: 700, color: "var(--danger)", marginBottom: 12, fontSize: 16 }}>
                        {book.price.toLocaleString("vi-VN")} ₫
                      </div>
                    )}
                  </div>
                  
                  <div className="book-card-footer" style={{ marginTop: 0 }}>
                    <span className={`badge ${book.availableCopies < 1 ? "badge-low" : "badge-ok"}`}>
                      Còn {book.availableCopies} cuốn
                    </span>
                    
                    <div style={{ display: "flex", gap: 8 }}>
                      {!book.isFlashSale && (
                        <button 
                          className="btn btn-sm btn-accent" 
                          onClick={() => handleAddToCart(book._id, 'borrow')} 
                          disabled={book.availableCopies < 1}
                          title="Mượn sách"
                        >
                          Mượn sách
                        </button>
                      )}
                      {book.price > 0 && (
                        <button 
                          className="btn btn-sm btn-warning" 
                          onClick={() => handleAddToCart(book._id, 'buy')} 
                          disabled={book.availableCopies < 1}
                          title="Mua sách"
                          style={{ background: "var(--warning)", color: "#fff", border: "none" }}
                        >
                          Mua sách
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            </div>
          )}
          
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginTop: 40, marginBottom: 40 }}>
              <button 
                className="btn btn-ghost" 
                disabled={currentPage === 1} 
                onClick={() => fetchBooks(search, category, publisher, minRating, sort, currentPage - 1)}
              >
                ← Trang trước
              </button>
              
              <div style={{ display: "flex", gap: 4 }}>
                {[...Array(totalPages)].map((_, i) => (
                  <button 
                    key={i} 
                    onClick={() => fetchBooks(search, category, publisher, minRating, sort, i + 1)}
                    style={{
                      width: 36, height: 36, borderRadius: 18, border: "none",
                      background: currentPage === i + 1 ? "var(--primary)" : "var(--bg-card)",
                      color: currentPage === i + 1 ? "#fff" : "var(--text-main)",
                      fontWeight: 600, cursor: "pointer", transition: "var(--transition)",
                      boxShadow: currentPage === i + 1 ? "var(--shadow-md)" : "none"
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <button 
                className="btn btn-ghost" 
                disabled={currentPage === totalPages} 
                onClick={() => fetchBooks(search, category, publisher, minRating, sort, currentPage + 1)}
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
