import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import ReturnFormModal from "../components/ReturnFormModal";
import socket from "../services/socket";

const STATUS = {
  returned: { label: "Đã trả", cls: "badge-ok" },
  borrowed: { label: "Đang mượn", cls: "badge-low" }, // Using badge-low for borrowed to show it's active
  overdue: { label: "Quá hạn", cls: "badge-none" }, // Using badge-none (danger) for overdue
};

export default function Borrows() {
  const [borrows, setBorrows] = useState([]);
  const [message, setMessage] = useState(null);
  const [extendModal, setExtendModal] = useState({ isOpen: false, borrowId: null, days: 7 });
  const [trackingModal, setTrackingModal] = useState({ isOpen: false, borrow: null });
  const [returnModal, setReturnModal] = useState({ isOpen: false, borrow: null });
  const { user } = useAuth();
  const canManage = user?.role === "admin" || user?.role === "librarian";

  const fetchBorrows = async () => {
    try {
      const res = await api.get("/borrows");
      setBorrows(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { 
    fetchBorrows(); 

    socket.on("borrows_updated", fetchBorrows);
    
    return () => {
      socket.off("borrows_updated", fetchBorrows);
    };
  }, []);

  const isOverdue = (b) => b.status === "borrowed" && new Date(b.dueDate) < new Date();

  const getStatus = (b) => {
    if (b.status === "returned") return STATUS.returned;
    if (isOverdue(b)) return STATUS.overdue;
    return STATUS.borrowed;
  };

  const handleReturn = async (id) => {
    if (!window.confirm("Xác nhận đã nhận lại sách và cộng lại số lượng vào kho?")) return;
    try {
      await api.put(`/borrows/${id}/return`);
      setMessage({ type: "success", text: "Đã duyệt trả sách thành công!" });
      fetchBorrows();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi khi trả sách." });
    }
  };
  const handleExtendClick = (id) => {
    setExtendModal({ isOpen: true, borrowId: id, days: 7 });
  };

  const submitExtend = async () => {
    const { borrowId, days } = extendModal;
    if (isNaN(days) || days <= 0) {
      return setMessage({ type: "error", text: "Số ngày gia hạn không hợp lệ." });
    }

    try {
      await api.put(`/borrows/${borrowId}/extend`, { days });
      setMessage({ type: "success", text: `Đã gia hạn thêm ${days} ngày.` });
      setExtendModal({ isOpen: false, borrowId: null, days: 7 });
      fetchBorrows();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Gia hạn thất bại." });
      setExtendModal({ isOpen: false, borrowId: null, days: 7 });
    }
  };

  const handleUpdateDelivery = async (id, deliveryStatus) => {
    try {
      await api.put(`/borrows/${id}/delivery-status`, { deliveryStatus });
      setMessage({ type: "success", text: "Đã cập nhật trạng thái giao hàng." });
      window.dispatchEvent(new Event("refreshAdminBadges"));
      fetchBorrows();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi cập nhật giao hàng." });
    }
  };

  const handleUpdatePayment = async (id, paymentStatus) => {
    try {
      await api.put(`/borrows/${id}/delivery-status`, { paymentStatus });
      setMessage({ type: "success", text: "Đã cập nhật trạng thái thanh toán." });
      window.dispatchEvent(new Event("refreshAdminBadges"));
      fetchBorrows();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi cập nhật thanh toán." });
    }
  };

  const handleReturnSuccess = (msg) => {
    setMessage({ type: "success", text: msg });
    setReturnModal({ isOpen: false, borrow: null });
    window.dispatchEvent(new Event("refreshAdminBadges"));
    fetchBorrows();
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">{canManage ? "Quản lý mượn trả" : "Sách đã mượn"}</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>{borrows.length} lượt mượn trong hệ thống</p>
        </div>
      </div>

      {message && <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>{message.text}</div>}

      {borrows.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📖</div>
          <p className="empty-state-title">Chưa có lượt mượn nào</p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Tên sách</th>
                {canManage && <th>Người mượn</th>}
                <th>Ngày mượn</th>
                <th>Hạn trả</th>
                <th>Hình thức</th>
                <th>Trạng thái</th>
                {canManage && <th>Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {borrows.map((b) => {
                const st = getStatus(b);
                return (
                  <tr key={b._id}>
                    <td style={{ fontWeight: 500, color: "var(--text-main)" }}>
                      {b.books?.map(item => item.bookId?.title).join(", ") || "(Đã xoá)"}
                    </td>
                    {canManage && <td style={{ color: "var(--text-muted)" }}>{b.userId?.name}</td>}
                    <td>{new Date(b.borrowDate).toLocaleDateString("vi-VN")}</td>
                    <td style={{ color: isOverdue(b) ? "var(--danger)" : "inherit" }}>
                      {new Date(b.dueDate).toLocaleDateString("vi-VN")}
                    </td>
                    <td>
                      {b.deliveryMethod === "delivery" ? (
                        <div>
                          <span className="badge badge-medium" style={{ background: "var(--info-light)", color: "var(--info)" }}>Giao hàng</span>
                          <p style={{ margin: "4px 0 0 0", fontSize: 11, color: "var(--text-muted)", maxWidth: 150 }}>{b.deliveryAddress}</p>
                        </div>
                      ) : (
                        <span className="badge badge-low">Lấy tại TV</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <span className={`badge ${st.cls}`}>{st.label}</span>
                        {b.deliveryMethod === "delivery" && b.status !== "returned" && (
                          <button 
                            className="btn btn-sm btn-ghost" 
                            style={{ fontSize: 11, padding: "4px 8px", color: "var(--primary)" }} 
                            onClick={() => setTrackingModal({ isOpen: true, borrow: b })}
                          >
                            📍 Theo dõi lộ trình
                          </button>
                        )}
                        {!canManage && b.status !== "returned" && (
                          <button 
                            className="btn btn-sm btn-warning" 
                            style={{ fontSize: 11, padding: "4px 8px", background: "var(--warning)", color: "#fff", border: "none" }} 
                            onClick={() => setReturnModal({ isOpen: true, borrow: b })}
                          >
                            📦 Yêu cầu trả sách
                          </button>
                        )}
                      </div>
                    </td>
                    {canManage && (
                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {b.status !== "returned" ? (
                            <div style={{ display: "flex", gap: 8 }}>
                              <button className="btn btn-ghost btn-sm" onClick={() => handleExtendClick(b._id)}>Gia hạn</button>
                              {b.deliveryMethod !== "delivery" && (
                                <button className="btn btn-primary btn-sm" onClick={() => handleReturn(b._id)}>Duyệt trả sách</button>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: "var(--text-muted)", fontSize: 13 }}>-</span>
                          )}
                          {b.deliveryMethod === "delivery" && b.status !== "returned" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                              <select 
                                value={b.deliveryStatus} 
                                onChange={(e) => handleUpdateDelivery(b._id, e.target.value)}
                                style={{ padding: "4px 8px", fontSize: 12, borderRadius: 4, border: "1px solid var(--border-light)" }}
                              >
                                <option value="pending">Chờ xử lý</option>
                                <option value="delivering">Đang giao</option>
                                <option value="delivered">Đã giao</option>
                                <option value="returning">Đang thu hồi</option>
                                <option value="returned">Đã thu hồi</option>
                              </select>
                              
                              <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                                TT: {b.paymentMethod === 'cod' ? 'COD' : b.paymentMethod === 'momo' ? 'Momo' : 'CK'}
                              </div>
                              <select 
                                value={b.paymentStatus || 'pending'} 
                                onChange={(e) => handleUpdatePayment(b._id, e.target.value)}
                                style={{ padding: "4px 8px", fontSize: 11, borderRadius: 4, border: "1px solid var(--border-light)", color: b.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)' }}
                              >
                                <option value="pending">Chưa thanh toán</option>
                                <option value="paid">Đã thanh toán</option>
                              </select>
                            </div>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Custom Extend Modal */}
      {extendModal.isOpen && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
          animation: "fadeIn 0.2s ease-out"
        }}>
          <div style={{
            background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 400,
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16, color: "var(--text-main)" }}>Gia hạn sách</h3>
            <div className="field">
              <label>Số ngày gia hạn thêm</label>
              <input 
                type="number" 
                min={1} 
                value={extendModal.days} 
                onChange={(e) => setExtendModal({ ...extendModal, days: parseInt(e.target.value) || 0 })} 
              />
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 24, justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setExtendModal({ isOpen: false, borrowId: null, days: 7 })}>Hủy</button>
              <button className="btn btn-primary" onClick={submitExtend}>Lưu thay đổi</button>
            </div>
          </div>
        </div>
      )}

      {/* Tracking Modal */}
      {trackingModal.isOpen && trackingModal.borrow && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
          animation: "fadeIn 0.2s ease-out"
        }}>
          <div style={{
            background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500,
            boxShadow: "var(--shadow-xl)", maxHeight: "90vh", display: "flex", flexDirection: "column"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "var(--text-main)" }}>Lộ trình đơn sách</h3>
              <button onClick={() => setTrackingModal({ isOpen: false, borrow: null })} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "var(--text-muted)" }}>✕</button>
            </div>
            
            <div style={{ background: "var(--bg-hover)", padding: 16, borderRadius: "var(--radius-md)", marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: "var(--text-main)", marginBottom: 4 }}>
                Sách: {trackingModal.borrow.books?.map(item => item.bookId?.title).join(", ")}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                Dự kiến giao: {trackingModal.borrow.estimatedDeliveryDate ? new Date(trackingModal.borrow.estimatedDeliveryDate).toLocaleDateString("vi-VN") : "Chưa xác định"}
              </div>
            </div>

            <div style={{ overflowY: "auto", flex: 1, paddingBottom: 16 }}>
              {(!trackingModal.borrow.trackingTimeline || trackingModal.borrow.trackingTimeline.length === 0) ? (
                <div style={{ textAlign: "center", color: "var(--text-muted)", padding: 32 }}>Chưa có thông tin lộ trình</div>
              ) : (
                <div className="tracking-timeline">
                  {/* Sắp xếp mới nhất lên đầu */}
                  {[...trackingModal.borrow.trackingTimeline].reverse().map((t, index) => (
                    <div key={index} className={`tracking-item ${index === 0 ? "active" : ""}`}>
                      <div className="tracking-dot"></div>
                      <div className="tracking-time">{new Date(t.timestamp).toLocaleString("vi-VN")}</div>
                      <div className="tracking-content" style={{ fontWeight: index === 0 ? 600 : 400 }}>
                        {t.message}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div style={{ marginTop: "auto", paddingTop: 16, textAlign: "right" }}>
              <button className="btn btn-primary" onClick={() => setTrackingModal({ isOpen: false, borrow: null })}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* Return Request Modal */}
      {returnModal.isOpen && returnModal.borrow && (
        <ReturnFormModal 
          borrow={returnModal.borrow}
          onClose={() => setReturnModal({ isOpen: false, borrow: null })}
          onSuccess={handleReturnSuccess}
        />
      )}
    </>
  );
}
