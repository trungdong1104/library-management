import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const STATUS = {
  returned: { label: "Đã trả", cls: "badge-ok" },
  borrowed: { label: "Đang mượn", cls: "badge-low" }, // Using badge-low for borrowed to show it's active
  overdue: { label: "Quá hạn", cls: "badge-none" }, // Using badge-none (danger) for overdue
};

export default function Borrows() {
  const [borrows, setBorrows] = useState([]);
  const [message, setMessage] = useState(null);
  const [extendModal, setExtendModal] = useState({ isOpen: false, borrowId: null, days: 7 });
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

  useEffect(() => { fetchBorrows(); }, []);

  const isOverdue = (b) => b.status === "borrowed" && new Date(b.dueDate) < new Date();

  const getStatus = (b) => {
    if (b.status === "returned") return STATUS.returned;
    if (isOverdue(b)) return STATUS.overdue;
    return STATUS.borrowed;
  };

  const handleReturn = async (id) => {
    try {
      await api.put(`/borrows/${id}/return`);
      setMessage({ type: "success", text: "Đã xác nhận trả sách." });
      fetchBorrows();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Thao tác thất bại." });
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
      fetchBorrows();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi cập nhật giao hàng." });
    }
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
                      {b.bookId?.title || "(Đã xoá)"}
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
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <span className={`badge ${st.cls}`}>{st.label}</span>
                        {b.deliveryMethod === "delivery" && b.status !== "returned" && (
                          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Giao: {b.deliveryStatus}</span>
                        )}
                      </div>
                    </td>
                    {canManage && (
                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {b.status !== "returned" ? (
                            <div style={{ display: "flex", gap: 8 }}>
                              <button className="btn btn-primary btn-sm" onClick={() => handleReturn(b._id)}>Trả</button>
                              <button className="btn btn-ghost btn-sm" onClick={() => handleExtendClick(b._id)}>Gia hạn</button>
                            </div>
                          ) : (
                            <span style={{ color: "var(--text-muted)", fontSize: 13 }}>-</span>
                          )}
                          {b.deliveryMethod === "delivery" && b.status !== "returned" && (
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
    </>
  );
}
