import { useEffect, useState } from "react";
import api from "../services/api";
import { getCoverUrl } from "../utils/imageHelper";
import { useAuth } from "../context/AuthContext";

export default function SwapHub() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "librarian";
  
  const [books, setBooks] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [offeredBookId, setOfferedBookId] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState(null);
  const [viewingBook, setViewingBook] = useState(null);
  
  // Admin delete states
  const [adminDeletingBook, setAdminDeletingBook] = useState(null);
  const [deleteReason, setDeleteReason] = useState("");

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await api.get("/swaps/books");
      setBooks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenModal = async (book) => {
    if (!user) {
      alert("Bạn cần đăng nhập để trao đổi sách!");
      // We don't have navigate imported, let's just alert for now or import it
      window.location.href = "/login";
      return;
    }
    setSelectedBook(book);
    setMessage(null);
    setShowModal(true);
    try {
      const res = await api.get("/swaps/my-books");
      setMyBooks(res.data.filter(b => b.status === "available"));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!offeredBookId) return setMessage({ type: "error", text: "Vui lòng chọn sách để đổi." });
    
    try {
      await api.post("/swaps/requests", {
        requestedBookId: selectedBook._id,
        offeredBookId,
        deliveryAddressRequester: deliveryAddress,
        deliveryPhoneRequester: deliveryPhone
      });
      setMessage({ type: "success", text: "Gửi đề nghị thành công! Hãy chờ chủ sách duyệt." });
      setTimeout(() => {
        setShowModal(false);
        fetchBooks();
      }, 2000);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi." });
    }
  };

  const handleAdminDelete = async (e) => {
    e.preventDefault();
    try {
      await api.delete(`/swaps/admin/books/${adminDeletingBook._id}`, {
        data: { reason: deleteReason }
      });
      setMessage({ type: "success", text: "Admin đã xóa sách thành công và gửi thông báo cho user!" });
      setAdminDeletingBook(null);
      setDeleteReason("");
      fetchBooks();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi xóa sách." });
    }
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Chợ Trao Đổi Sách</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
            Tìm kiếm những cuốn sách thú vị từ cộng đồng và đề nghị trao đổi!
          </p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {books.map(book => (
          <div key={book._id} style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", display: "flex", gap: 32, position: "relative" }}>
            <div style={{ width: 150, height: 210, flexShrink: 0, borderRadius: 8, overflow: "hidden", border: "1px solid var(--border-light)", backgroundColor: "var(--bg-hover)" }}>
              {book.coverImage ? (
                <img src={book.coverImage.startsWith("http") ? book.coverImage : getCoverUrl(book.coverImage)} alt={book.title} style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} />
              ) : (
                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa", fontSize: 13 }}>
                  Chưa có ảnh
                </div>
              )}
            </div>
            
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h3 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 8px 0", color: "var(--text-main)" }}>
                    {book.title}
                  </h3>
                  <p style={{ margin: "0 0 16px 0", fontSize: 16, color: "var(--text-muted)" }}>
                    bởi <span style={{ fontWeight: 600, color: "var(--text-main)" }}>{book.author}</span>
                  </p>
                </div>
                <button 
                  className="btn btn-ghost btn-sm" 
                  onClick={() => setViewingBook(book)}
                  style={{ padding: "8px", fontSize: 18, color: "var(--primary-main)", background: "var(--primary-light)", borderRadius: "var(--radius-full)" }}
                  title="Xem chi tiết"
                >
                  🔍
                </button>
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
                <span className="badge badge-low" style={{ fontSize: 13, padding: "4px 12px" }}>{book.category}</span>
                <span className="badge badge-medium" style={{ background: "var(--warning-light)", color: "var(--warning)", fontSize: 13, padding: "4px 12px" }}>Tình trạng: {book.condition}</span>
              </div>
              
              <div style={{ padding: 16, background: "var(--bg-body)", borderRadius: 8, marginBottom: "auto" }}>
                <p style={{ margin: 0, fontSize: 14, color: "var(--text-main)" }}>
                  Sách của: <strong>{book.userId?.name}</strong>
                </p>
                {book.description && (
                  <p style={{ margin: "8px 0 0 0", fontSize: 14, color: "var(--text-muted)", fontStyle: "italic" }}>
                    "{book.description}"
                  </p>
                )}
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 24 }}>
                {isAdmin && (
                  <button 
                    className="btn btn-ghost"
                    style={{ border: "1px solid var(--danger)", color: "var(--danger)" }}
                    title="Admin Xóa Sách"
                    onClick={() => setAdminDeletingBook(book)}
                  >
                    🗑️ Xóa Sách Này
                  </button>
                )}
                <button 
                  className="btn btn-primary" 
                  style={{ padding: "10px 24px" }}
                  onClick={() => handleOpenModal(book)}
                >
                  Đề nghị đổi sách
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {books.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
          Hiện tại chưa có ai đăng sách trên chợ.
        </div>
      )}

      {showModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Đề nghị đổi sách</h3>
            
            {message && (
              <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 16 }}>
                {message.text}
              </div>
            )}

            <div style={{ padding: 12, background: "var(--bg-body)", borderRadius: 8, marginBottom: 16 }}>
              <p style={{ margin: "0 0 4px 0", fontSize: 13 }}>Bạn muốn đổi lấy:</p>
              <strong style={{ fontSize: 16 }}>{selectedBook.title}</strong>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>Chủ sách: {selectedBook.userId?.name}</p>
            </div>

            <form onSubmit={handleSubmitRequest}>
              <div className="field">
                <label>Chọn sách của bạn để đổi *</label>
                <select value={offeredBookId} onChange={e => setOfferedBookId(e.target.value)} required>
                  <option value="">-- Chọn sách bạn đã đăng --</option>
                  {myBooks.map(b => (
                    <option key={b._id} value={b._id}>{b.title} ({b.condition})</option>
                  ))}
                </select>
                {myBooks.length === 0 && (
                  <p style={{ fontSize: 12, color: "var(--danger)", marginTop: 4 }}>Bạn chưa đăng sách nào. Hãy vào "Sách của tôi" để đăng thêm.</p>
                )}
              </div>
              
              <div className="field">
                <label>Số điện thoại giao hàng *</label>
                <input type="text" value={deliveryPhone} onChange={e => setDeliveryPhone(e.target.value)} required />
              </div>

              <div className="field">
                <label>Địa chỉ giao hàng (Admin sẽ lấy sách của bạn ở đây và giao sách đổi về đây) *</label>
                <textarea rows={2} value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} required />
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 24 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary" disabled={myBooks.length === 0}>Gửi đề nghị</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Xem thông tin sách */}
      {viewingBook && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500, boxShadow: "var(--shadow-xl)", transform: "scale(1)", animation: "fadeIn 0.2s ease-out" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: "var(--text-main)" }}>Thông tin sách</h3>
              <button onClick={() => setViewingBook(null)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "var(--text-muted)" }}>✕</button>
            </div>
            
            <div style={{ display: "flex", gap: 16 }}>
              {viewingBook.coverImage ? (
                <img src={viewingBook.coverImage.startsWith("http") ? viewingBook.coverImage : getCoverUrl(viewingBook.coverImage)} alt={viewingBook.title} style={{ width: 120, height: 160, objectFit: "cover", borderRadius: 8, border: "1px solid var(--border-light)" }} />
              ) : (
                <div style={{ width: 120, height: 160, backgroundColor: "#f0f0f0", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "#999", border: "1px solid var(--border-light)", textAlign: "center", fontSize: 12 }}>
                  Không có ảnh
                </div>
              )}
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: "0 0 8px 0", fontSize: 18, color: "var(--primary-main)" }}>{viewingBook.title}</h4>
                <p style={{ margin: "0 0 4px 0", fontSize: 14 }}><strong>Tác giả:</strong> {viewingBook.author}</p>
                <p style={{ margin: "0 0 4px 0", fontSize: 14 }}><strong>Thể loại:</strong> {viewingBook.category}</p>
                <p style={{ margin: "0 0 12px 0", fontSize: 14 }}>
                  <strong>Tình trạng:</strong> <span className="badge badge-none" style={{ marginLeft: 8 }}>{viewingBook.condition}</span>
                </p>
                <p style={{ margin: "0 0 4px 0", fontSize: 14 }}><strong>Chủ sách:</strong> {viewingBook.userId?.name}</p>
              </div>
            </div>
            
            {viewingBook.description && (
              <div style={{ marginTop: 16, padding: 12, background: "var(--bg-body)", borderRadius: 8, fontSize: 14, color: "var(--text-muted)", fontStyle: "italic" }}>
                "{viewingBook.description}"
              </div>
            )}
            
            <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end", gap: 12 }}>
              <button className="btn btn-ghost" onClick={() => setViewingBook(null)}>Đóng</button>
              <button className="btn btn-primary" onClick={() => {
                setViewingBook(null);
                handleOpenModal(viewingBook);
              }}>Đề nghị đổi sách</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Admin Xác Nhận Xóa Sách */}
      {adminDeletingBook && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "var(--bg-card)", padding: 32, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 400, boxShadow: "var(--shadow-xl)", transform: "scale(1)", animation: "fadeIn 0.2s ease-out" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--danger-light)", color: "var(--danger)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                🛡️
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: "var(--danger)" }}>Admin Gỡ Sách</h3>
            </div>
            <p style={{ color: "var(--text-muted)", marginBottom: 16, fontSize: 14 }}>
              Bạn đang tiến hành gỡ cuốn sách <strong>{adminDeletingBook.title}</strong> của người dùng <strong>{adminDeletingBook.userId?.name}</strong> khỏi chợ trao đổi.
            </p>
            <form onSubmit={handleAdminDelete}>
              <div className="field">
                <label>Lý do gỡ sách (bắt buộc) *</label>
                <textarea 
                  rows={3} 
                  value={deleteReason} 
                  onChange={e => setDeleteReason(e.target.value)} 
                  required 
                  placeholder="VD: Sách không phù hợp, hình ảnh phản cảm..."
                  style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid var(--border-light)", marginTop: 8 }}
                />
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>
                  Hệ thống sẽ gửi kèm lý do này vào Thông báo tới người dùng.
                </p>
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 24 }}>
                <button type="button" className="btn btn-ghost" onClick={() => { setAdminDeletingBook(null); setDeleteReason(""); }}>Hủy</button>
                <button type="submit" className="btn" style={{ background: "var(--danger)", color: "#fff", border: "none" }}>Gỡ sách</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
