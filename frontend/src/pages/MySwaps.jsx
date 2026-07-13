import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { BOOK_CATEGORIES } from "../utils/categories";

export default function MySwaps() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("my-books");
  
  const [myBooks, setMyBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Form for new/edit book
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBookId, setEditingBookId] = useState(null);
  const [deletingBookId, setDeletingBookId] = useState(null);
  const [newBook, setNewBook] = useState({ title: "", author: "", category: BOOK_CATEGORIES[0], condition: "Tốt", description: "", coverImage: "" });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resBooks = await api.get("/swaps/my-books");
      setMyBooks(resBooks.data);
      const resReqs = await api.get("/swaps/requests");
      setRequests(resReqs.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      if (editingBookId) {
        await api.put(`/swaps/books/${editingBookId}`, newBook);
        setMessage({ type: "success", text: "Cập nhật sách thành công!" });
      } else {
        await api.post("/swaps/books", newBook);
        setMessage({ type: "success", text: "Đăng sách thành công!" });
      }
      setShowAddModal(false);
      setEditingBookId(null);
      setNewBook({ title: "", author: "", category: BOOK_CATEGORIES[0], condition: "Tốt", description: "", coverImage: "" });
      fetchData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi khi lưu sách." });
    }
  };

  const handleEditBook = (book) => {
    setEditingBookId(book._id);
    setNewBook({
      title: book.title,
      author: book.author,
      category: book.category,
      condition: book.condition,
      description: book.description || "",
      coverImage: book.coverImage || ""
    });
    setShowAddModal(true);
  };

  const handleDeleteBook = async (id) => {
    try {
      await api.delete(`/swaps/books/${id}`);
      setMessage({ type: "success", text: "Xóa sách thành công!" });
      setDeletingBookId(null);
      fetchData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi khi xóa sách." });
      setDeletingBookId(null);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("cover", file);
    
    setUploading(true);
    try {
      const res = await api.post("/upload/swap-cover", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setNewBook({ ...newBook, coverImage: res.data.filePath });
    } catch (err) {
      setMessage({ type: "error", text: "Lỗi tải ảnh lên." });
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/swaps/requests/${id}/status`, { status });
      setMessage({ type: "success", text: "Đã cập nhật trạng thái." });
      fetchData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi." });
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case "pending": return <span className="badge badge-low">Chờ phản hồi</span>;
      case "accepted": return <span className="badge badge-ok">Đã chấp nhận (Chờ giao hàng)</span>;
      case "rejected": return <span className="badge badge-none">Đã từ chối</span>;
      case "delivering": return <span className="badge badge-medium" style={{background: "var(--warning-light)", color: "var(--warning)"}}>Đang giao hàng chéo</span>;
      case "completed": return <span className="badge badge-ok">Trao đổi thành công</span>;
      default: return null;
    }
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Quản lý Đổi Sách</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
            Sách của tôi trên chợ & Các lời mời trao đổi.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 24, borderBottom: "1px solid var(--border-light)" }}>
        <div 
          onClick={() => setActiveTab("my-books")}
          style={{ padding: "12px 16px", cursor: "pointer", borderBottom: activeTab === "my-books" ? "2px solid var(--primary-main)" : "none", color: activeTab === "my-books" ? "var(--primary-main)" : "var(--text-muted)", fontWeight: activeTab === "my-books" ? 600 : 400 }}
        >
          Sách của tôi
        </div>
        <div 
          onClick={() => setActiveTab("requests")}
          style={{ padding: "12px 16px", cursor: "pointer", borderBottom: activeTab === "requests" ? "2px solid var(--primary-main)" : "none", color: activeTab === "requests" ? "var(--primary-main)" : "var(--text-muted)", fontWeight: activeTab === "requests" ? 600 : 400 }}
        >
          Lời mời trao đổi
        </div>
      </div>

      {message && (
        <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 16 }}>
          {message.text}
        </div>
      )}

      {activeTab === "my-books" && (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Đăng sách mới</button>
          </div>
          
          {myBooks.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", background: "var(--bg-card)", borderRadius: 8 }}>
              Bạn chưa đăng cuốn sách nào.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tên sách</th>
                    <th>Tác giả</th>
                    <th>Thể loại</th>
                    <th>Tình trạng</th>
                    <th>Trạng thái</th>
                    <th style={{ textAlign: "right" }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {myBooks.map(b => (
                    <tr key={b._id}>
                      <td style={{ fontWeight: 600 }}>{b.title}</td>
                      <td>{b.author}</td>
                      <td>{b.category}</td>
                      <td>{b.condition}</td>
                      <td>
                        <span className={`badge ${b.status === "available" ? "badge-low" : b.status === "swapping" ? "badge-medium" : "badge-ok"}`}>
                          {b.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        {b.status === "available" && (
                          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                            <button 
                              className="btn btn-ghost btn-sm" 
                              onClick={() => handleEditBook(b)}
                              style={{ border: "1px solid var(--border-light)", color: "var(--text-main)" }}
                            >
                              ✏️ Sửa
                            </button>
                            <button 
                              className="btn btn-ghost btn-sm" 
                              onClick={() => setDeletingBookId(b._id)} 
                              style={{ border: "1px solid var(--danger)", color: "var(--danger)", background: "var(--danger-light)" }}
                            >
                              🗑️ Xóa
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "requests" && (
        <div>
          {requests.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", background: "var(--bg-card)", borderRadius: 8 }}>
              Chưa có lời mời nào.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {requests.map(r => {
                const userId = String(user?._id || user?.id);
                const rOwnerId = String(r.ownerId?._id || r.ownerId);
                const isOwner = rOwnerId === userId; // I am the one receiving the request
                return (
                  <div key={r._id} style={{ background: "var(--bg-card)", padding: 20, borderRadius: 8, border: "1px solid var(--border-light)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                      <h4 style={{ margin: 0, fontSize: 16, color: "var(--primary-main)" }}>
                        {isOwner ? "Có người muốn đổi sách với bạn!" : "Bạn đã gửi lời mời đổi sách"}
                      </h4>
                      <div>{getStatusBadge(r.status)}</div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                      <div style={{ padding: 16, background: "var(--bg-body)", borderRadius: 8 }}>
                        <p style={{ margin: "0 0 8px 0", fontSize: 13, color: "var(--text-muted)" }}>Sách của {isOwner ? "bạn" : "người ta"} (Sách bị yêu cầu):</p>
                        <strong style={{ fontSize: 16 }}>{r.requestedBookId?.title}</strong>
                        <p style={{ margin: "4px 0 0 0", fontSize: 13 }}>Tình trạng: {r.requestedBookId?.condition}</p>
                      </div>
                      
                      <div style={{ padding: 16, background: "var(--bg-body)", borderRadius: 8 }}>
                        <p style={{ margin: "0 0 8px 0", fontSize: 13, color: "var(--text-muted)" }}>Sách của {isOwner ? "người ta" : "bạn"} (Sách đem ra đổi):</p>
                        <strong style={{ fontSize: 16 }}>{r.offeredBookId?.title}</strong>
                        <p style={{ margin: "4px 0 0 0", fontSize: 13 }}>Tình trạng: {r.offeredBookId?.condition}</p>
                        {isOwner && (
                          <p style={{ margin: "8px 0 0 0", fontSize: 13, color: "var(--info)" }}>
                            Người gửi yêu cầu: {r.requesterId?.name}
                          </p>
                        )}
                      </div>
                    </div>

                    {isOwner && r.status === "pending" && (
                      <div style={{ display: "flex", gap: 12, marginTop: 16, justifyContent: "flex-end" }}>
                        <button className="btn btn-ghost" onClick={() => handleUpdateStatus(r._id, "rejected")}>Từ chối</button>
                        <button className="btn btn-primary" onClick={() => handleUpdateStatus(r._id, "accepted")}>Đồng ý đổi</button>
                      </div>
                    )}
                    
                    {r.status === "accepted" && (
                      <div style={{ marginTop: 16, fontSize: 13, color: "var(--warning)" }}>
                        Thỏa thuận đã được chốt! Vui lòng chờ Admin thư viện liên hệ để tiến hành giao nhận sách.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Đăng Sách */}
      {showAddModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto" }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>{editingBookId ? "Cập nhật sách" : "Đăng sách lên chợ"}</h3>
            
            <form onSubmit={handleAddBook}>
              <div className="field">
                <label>Tên sách *</label>
                <input type="text" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} required />
              </div>
              <div className="field">
                <label>Tác giả *</label>
                <input type="text" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} required />
              </div>
              <div className="field">
                <label>Thể loại *</label>
                <select value={newBook.category} onChange={e => setNewBook({...newBook, category: e.target.value})} required>
                  {BOOK_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Tình trạng *</label>
                <select value={newBook.condition} onChange={e => setNewBook({...newBook, condition: e.target.value})} required>
                  <option value="Mới">Mới</option>
                  <option value="Tốt">Tốt</option>
                  <option value="Cũ">Cũ</option>
                </select>
              </div>
              <div className="field">
                <label>Ảnh Bìa Sách (Tùy chọn)</label>
                <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                {uploading && <span style={{ fontSize: 12, color: "var(--info)" }}>Đang tải ảnh...</span>}
                {newBook.coverImage && !uploading && <span style={{ fontSize: 12, color: "var(--success)" }}>Đã tải ảnh lên!</span>}
              </div>
              <div className="field">
                <label>Mô tả thêm (Tùy chọn)</label>
                <textarea rows={3} value={newBook.description} onChange={e => setNewBook({...newBook, description: e.target.value})} />
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 24 }}>
                <button type="button" className="btn btn-ghost" onClick={() => {
                  setShowAddModal(false);
                  setEditingBookId(null);
                  setNewBook({ title: "", author: "", category: BOOK_CATEGORIES[0], condition: "Tốt", description: "", coverImage: "" });
                }}>Hủy</button>
                <button type="submit" className="btn btn-primary">{editingBookId ? "Lưu thay đổi" : "Đăng sách"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Xác nhận Xóa */}
      {deletingBookId && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "var(--bg-card)", padding: 32, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 400, textAlign: "center", boxShadow: "var(--shadow-xl)", transform: "scale(1)", animation: "fadeIn 0.2s ease-out" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--danger-light)", color: "var(--danger)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 16px auto" }}>
              ⚠️
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: "var(--text-main)" }}>Xóa bài đăng sách?</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: 24, fontSize: 15 }}>
              Bạn có chắc chắn muốn xóa cuốn sách này khỏi chợ đổi sách không? Hành động này không thể hoàn tác.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button 
                className="btn btn-ghost" 
                onClick={() => setDeletingBookId(null)}
                style={{ flex: 1, padding: "12px 0", border: "1px solid var(--border-light)" }}
              >
                Hủy bỏ
              </button>
              <button 
                className="btn" 
                onClick={() => handleDeleteBook(deletingBookId)}
                style={{ flex: 1, padding: "12px 0", background: "var(--danger)", color: "#fff", border: "none" }}
              >
                Xóa sách
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
