import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getCoverUrl } from "../utils/imageHelper";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState(null);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "librarian";

  const fetchOrders = async () => {
    try {
      // Fetch both orders and borrows
      const [ordersRes, borrowsRes] = await Promise.all([
        api.get("/orders"),
        api.get("/borrows")
      ]);
      
      const mappedOrders = ordersRes.data.map(o => ({ ...o, type: "buy" }));
      const mappedBorrows = borrowsRes.data
        .filter(b => b.deliveryMethod === "delivery")
        .map(b => ({
          _id: b._id,
          type: "borrow",
          bookId: b.bookId,
          userId: b.userId,
          quantity: 1,
          totalPrice: 0,
          deliveryAddress: b.deliveryAddress,
          deliveryPhone: b.deliveryPhone,
          status: b.deliveryStatus, // pending, delivering, delivered, returning, returned
          createdAt: b.borrowDate,
          dueDate: b.dueDate
        }));

      const combined = [...mappedOrders, ...mappedBorrows].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(combined);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [isAdmin]);

  const handleUpdateStatus = async (id, type, status) => {
    try {
      if (type === "buy") {
        await api.put(`/orders/${id}/status`, { status });
      } else {
        await api.put(`/borrows/${id}/delivery-status`, { deliveryStatus: status });
      }
      setMessage({ type: "success", text: "Cập nhật trạng thái thành công." });
      fetchOrders();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi cập nhật." });
    }
  };

  const getStatusBadge = (status, type) => {
    if (type === "borrow") {
      switch (status) {
        case "pending": return <span className="badge badge-low">Chờ xử lý</span>;
        case "delivering": return <span className="badge badge-high" style={{ background: "var(--warning-light)", color: "var(--warning)" }}>Đang giao sách</span>;
        case "delivered": return <span className="badge badge-ok">Đã giao sách</span>;
        case "returning": return <span className="badge badge-medium" style={{ background: "var(--info-light)", color: "var(--info)" }}>Đang thu hồi</span>;
        case "returned": return <span className="badge badge-ok">Đã thu hồi</span>;
        default: return null;
      }
    } else {
      switch (status) {
        case "pending": return <span className="badge badge-low">Chờ xử lý</span>;
        case "processing": return <span className="badge badge-medium" style={{ background: "var(--info-light)", color: "var(--info)" }}>Đang chuẩn bị hàng</span>;
        case "delivering": return <span className="badge badge-high" style={{ background: "var(--warning-light)", color: "var(--warning)" }}>Đang giao hàng</span>;
        case "completed": return <span className="badge badge-ok">Đã giao hàng</span>;
        case "cancelled": return <span className="badge badge-none">Đã hủy</span>;
        default: return null;
      }
    }
  };

  return (
    <>
      <div className="section-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 className="section-title">Đơn giao sách Online</h2>
            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
              {isAdmin ? "Quản lý đơn Mua sách và Mượn sách giao tận nhà." : "Theo dõi đơn giao sách của bạn."}
            </p>
          </div>
        </div>
      </div>

      {message && <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>{message.text}</div>}

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <p className="empty-state-title">Chưa có đơn hàng nào</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map((o) => (
            <div key={o._id} style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", display: "flex", gap: 24 }}>
              <div style={{ width: 80, height: 110, borderRadius: "var(--radius-sm)", overflow: "hidden", background: "var(--bg-hover)", flexShrink: 0 }}>
                {o.bookId?.coverImage ? (
                  <img src={getCoverUrl(o.bookId.coverImage)} alt={o.bookId.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>Sách</div>
                )}
              </div>
              
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <h4 style={{ fontSize: 16, fontWeight: 600 }}>{o.bookId?.title}</h4>
                    {o.type === "borrow" ? (
                      <span className="badge badge-medium" style={{ background: "var(--info-light)", color: "var(--info)" }}>Mượn sách</span>
                    ) : (
                      <span className="badge badge-medium" style={{ background: "var(--warning-light)", color: "var(--warning)" }}>Mua sách</span>
                    )}
                  </div>
                  <div style={{ fontWeight: 700, color: "var(--warning)", fontSize: 16 }}>
                    {o.type === "buy" ? `${o.totalPrice.toLocaleString("vi-VN")}đ` : "Miễn phí"}
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
                  Số lượng: {o.quantity} | {o.type === "borrow" ? "Mượn ngày" : "Đặt ngày"}: {new Date(o.createdAt).toLocaleDateString("vi-VN")}
                  {o.type === "borrow" && o.dueDate && ` | Hạn trả: ${new Date(o.dueDate).toLocaleDateString("vi-VN")}`}
                </div>
                
                <div style={{ padding: 12, background: "var(--bg-body)", borderRadius: "var(--radius-sm)", marginBottom: 16 }}>
                  <p style={{ margin: "0 0 4px 0", fontSize: 13, fontWeight: 600 }}>Thông tin giao hàng:</p>
                  {isAdmin && <p style={{ margin: "0 0 4px 0", fontSize: 13, color: "var(--text-main)" }}>Người nhận: {o.userId?.name} ({o.deliveryPhone || o.userId?.phone || "Chưa có SĐT"})</p>}
                  <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>Địa chỉ: {o.deliveryAddress}</p>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    Trạng thái: {getStatusBadge(o.status, o.type)}
                  </div>
                  
                  {isAdmin && (
                    <div style={{ display: "flex", gap: 8 }}>
                      {o.type === "buy" ? (
                        <>
                          {o.status === "pending" && <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "processing")}>Đóng gói</button>}
                          {o.status === "processing" && <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "delivering")}>Giao hàng</button>}
                          {o.status === "delivering" && <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "completed")}>Hoàn thành</button>}
                          {o.status !== "completed" && o.status !== "cancelled" && <button className="btn btn-danger btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "cancelled")}>Hủy đơn</button>}
                        </>
                      ) : (
                        <>
                          {o.status === "pending" && <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "delivering")}>Giao sách</button>}
                          {o.status === "delivering" && <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "delivered")}>Khách đã nhận</button>}
                          {o.status === "delivered" && <button className="btn btn-warning btn-sm" style={{ background: "var(--warning)", color: "#fff", border: "none" }} onClick={() => handleUpdateStatus(o._id, o.type, "returning")}>Thu hồi sách</button>}
                          {o.status === "returning" && <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "returned")}>Đã thu hồi</button>}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
