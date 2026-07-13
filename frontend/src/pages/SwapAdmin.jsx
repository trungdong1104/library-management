import { useEffect, useState } from "react";
import api from "../services/api";

export default function SwapAdmin() {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState(null);
  const [viewingBook, setViewingBook] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/swaps/admin");
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/swaps/requests/${id}/status`, { status });
      setMessage({ type: "success", text: "Cập nhật trạng thái thành công." });
      fetchData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi cập nhật." });
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case "pending": return <span className="badge badge-none" style={{background: "#eee", color: "#666"}}>Chờ User duyệt</span>;
      case "rejected": return <span className="badge badge-none">Bị User từ chối</span>;
      case "accepted": return <span className="badge badge-low">Chờ Admin đi lấy sách</span>;
      case "delivering": return <span className="badge badge-medium" style={{background: "var(--warning-light)", color: "var(--warning)"}}>Đang giao chéo</span>;
      case "completed": return <span className="badge badge-ok">Đã hoàn tất</span>;
      default: return null;
    }
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Quản lý Đơn Trao Đổi</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
            Vận chuyển và thu hồi sách giữa 2 người dùng.
          </p>
        </div>
      </div>

      {message && (
        <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 16 }}>
          {message.text}
        </div>
      )}

      {requests.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", background: "var(--bg-card)", borderRadius: 8 }}>
          Chưa có đơn trao đổi nào cần xử lý.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {requests.map(r => (
            <div key={r._id} style={{ background: "var(--bg-card)", padding: 20, borderRadius: 8, border: "1px solid var(--border-light)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <h4 style={{ margin: 0, fontSize: 16, color: "var(--primary-main)" }}>
                  Đơn đổi sách #{r._id.toString().slice(-6).toUpperCase()}
                </h4>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  Trạng thái: {getStatusBadge(r.status)}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                {/* Người A (Owner) */}
                <div style={{ padding: 16, background: "var(--bg-body)", borderRadius: 8 }}>
                  <p style={{ margin: "0 0 8px 0", fontSize: 13, fontWeight: 600, color: "var(--text-main)" }}>Bên A (Chủ sách ban đầu)</p>
                  <p style={{ margin: "0 0 4px 0", fontSize: 13 }}>Người dùng: <strong>{r.ownerId?.name}</strong> ({r.ownerId?.phone || "Chưa có SDT"})</p>
                  <p style={{ margin: "0 0 12px 0", fontSize: 13, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 8 }}>
                    Sách cần thu: 
                    <strong style={{ color: "var(--primary-main)", cursor: "pointer" }} onClick={() => setViewingBook(r.requestedBookId)}>
                      {r.requestedBookId?.title} 🔍
                    </strong>
                  </p>
                  <hr style={{ border: "none", borderTop: "1px dashed var(--border-light)", margin: "8px 0" }} />
                  <p style={{ margin: "0 0 4px 0", fontSize: 13, color: "var(--info)", display: "flex", alignItems: "center", gap: 8 }}>
                    Sẽ nhận lại sách: 
                    <strong style={{ cursor: "pointer" }} onClick={() => setViewingBook(r.offeredBookId)}>
                      {r.offeredBookId?.title} 🔍
                    </strong>
                  </p>
                  <p style={{ margin: "0", fontSize: 13, color: "var(--text-muted)" }}>Địa chỉ (Lấy/Giao): {r.ownerId?.address}</p>
                </div>
                
                {/* Người B (Requester) */}
                <div style={{ padding: 16, background: "var(--bg-body)", borderRadius: 8 }}>
                  <p style={{ margin: "0 0 8px 0", fontSize: 13, fontWeight: 600, color: "var(--text-main)" }}>Bên B (Người gửi lời mời)</p>
                  <p style={{ margin: "0 0 4px 0", fontSize: 13 }}>Người dùng: <strong>{r.requesterId?.name}</strong> ({r.deliveryPhoneRequester || r.requesterId?.phone || "Chưa có SDT"})</p>
                  <p style={{ margin: "0 0 12px 0", fontSize: 13, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 8 }}>
                    Sách cần thu: 
                    <strong style={{ color: "var(--primary-main)", cursor: "pointer" }} onClick={() => setViewingBook(r.offeredBookId)}>
                      {r.offeredBookId?.title} 🔍
                    </strong>
                  </p>
                  <hr style={{ border: "none", borderTop: "1px dashed var(--border-light)", margin: "8px 0" }} />
                  <p style={{ margin: "0 0 4px 0", fontSize: 13, color: "var(--info)", display: "flex", alignItems: "center", gap: 8 }}>
                    Sẽ nhận lại sách: 
                    <strong style={{ cursor: "pointer" }} onClick={() => setViewingBook(r.requestedBookId)}>
                      {r.requestedBookId?.title} 🔍
                    </strong>
                  </p>
                  <p style={{ margin: "0", fontSize: 13, color: "var(--text-muted)" }}>Địa chỉ (Lấy/Giao): {r.deliveryAddressRequester}</p>
                </div>
              </div>

              {/* Admin Actions */}
              <div style={{ display: "flex", gap: 8, marginTop: 16, justifyContent: "flex-end" }}>
                {r.status === "accepted" && <button className="btn btn-primary" onClick={() => handleUpdateStatus(r._id, "delivering")}>Bắt đầu Lấy & Giao sách</button>}
                {r.status === "delivering" && <button className="btn btn-success" onClick={() => handleUpdateStatus(r._id, "completed")}>Hoàn tất đơn (Cả 2 đã nhận)</button>}
              </div>
            </div>
          ))}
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
                <img src={viewingBook.coverImage} alt={viewingBook.title} style={{ width: 120, height: 160, objectFit: "cover", borderRadius: 8, border: "1px solid var(--border-light)" }} />
              ) : (
                <div style={{ width: 120, height: 160, backgroundColor: "#f0f0f0", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "#999", border: "1px solid var(--border-light)" }}>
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
              </div>
            </div>
            
            {viewingBook.description && (
              <div style={{ marginTop: 16, padding: 12, background: "var(--bg-body)", borderRadius: 8, fontSize: 14, color: "var(--text-muted)", fontStyle: "italic" }}>
                "{viewingBook.description}"
              </div>
            )}
            
            <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
              <button className="btn btn-primary" onClick={() => setViewingBook(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
