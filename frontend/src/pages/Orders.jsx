import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getCoverUrl } from "../utils/imageHelper";
import socket from "../services/socket";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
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
          items: b.books,
          userId: b.userId,
          quantity: b.books.reduce((acc, cur) => acc + cur.quantity, 0),
          totalPrice: 0,
          deliveryAddress: b.deliveryAddress,
          deliveryPhone: b.deliveryPhone,
          status: b.deliveryStatus, // pending, delivering, delivered, returning, returned
          createdAt: b.borrowDate,
          dueDate: b.dueDate,
          trackingTimeline: b.trackingTimeline
        }));

      const combined = [...mappedOrders, ...mappedBorrows].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(combined);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrders();
    
    socket.on("orders_updated", fetchOrders);
    socket.on("borrows_updated", fetchOrders);

    return () => {
      socket.off("orders_updated", fetchOrders);
      socket.off("borrows_updated", fetchOrders);
    };
  }, [isAdmin]);

  const handleUpdateStatus = async (id, type, status) => {
    try {
      if (type === "buy") {
        await api.put(`/orders/${id}/status`, { status });
      } else {
        await api.put(`/borrows/${id}/delivery-status`, { deliveryStatus: status });
      }
      setMessage({ type: "success", text: "Cập nhật trạng thái thành công." });
      window.dispatchEvent(new Event("refreshAdminBadges"));
      fetchOrders();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi cập nhật." });
    }
  };

  const handleCancelUserOrder = async (id, type) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy đơn này không?")) return;
    try {
      if (type === "buy") {
        await api.put(`/orders/${id}/cancel`);
      } else {
        await api.put(`/borrows/${id}/cancel`);
      }
      setMessage({ type: "success", text: "Đã hủy đơn thành công." });
      fetchOrders();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi khi hủy đơn." });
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
            <h2 className="section-title">{isAdmin ? "Quản lý đơn giao" : "Theo dõi đơn hàng"}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
              {isAdmin ? "Quản lý đơn Mua sách và Mượn sách giao tận nhà." : "Kiểm tra trạng thái và lịch sử đơn hàng của bạn."}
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
        <>
          {isAdmin ? (
            <div style={{ background: "var(--bg-card)", borderRadius: "var(--radius-lg)", overflow: "hidden", border: "1px solid var(--border-light)", boxShadow: "var(--shadow-sm)" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--bg-hover)", textAlign: "left", fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Bìa</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Thông tin đơn</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Người nhận</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Loại</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)" }}>Trạng thái</th>
                    <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-light)", textAlign: "right" }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o, index) => (
                    <tr key={o._id} style={{ borderBottom: "1px solid var(--border-light)", animation: `fadeInUp 0.2s ease-out ${index * 0.03}s backwards` }}>
                      <td style={{ padding: "6px 12px" }}>
                        <div style={{ width: 40, height: 40, background: "var(--bg-hover)", borderRadius: "var(--radius-full)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                          {o.type === "buy" ? "🛍️" : "📚"}
                        </div>
                      </td>
                      <td style={{ padding: "6px 12px", maxWidth: 220, fontSize: 13 }}>
                        <div style={{ fontWeight: 600, color: "var(--text-main)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          Đơn hàng gồm {o.items?.length || 0} sách
                        </div>
                        <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 4 }}>
                          Tổng SL: {o.items?.reduce((acc, item) => acc + item.quantity, 0) || 0} | {o.type === "buy" ? `${(o.totalPrice || 0).toLocaleString("vi-VN")}đ` : "Miễn phí"}
                        </div>
                        <button className="btn btn-ghost btn-sm" style={{ padding: "2px 8px", fontSize: 11, marginTop: 6 }} onClick={() => setSelectedOrder(o)}>
                          Xem chi tiết
                        </button>
                      </td>
                      <td style={{ padding: "6px 12px", fontSize: 13, maxWidth: 200 }}>
                        <div style={{ color: "var(--text-main)", fontWeight: 500 }}>
                          {o.userId?.name || o.guestName || "Khách vãng lai"}
                          {!o.userId && <span style={{ marginLeft: 4, color: "var(--info)", fontSize: 10 }}>(Guest)</span>}
                        </div>
                        <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{o.deliveryPhone || o.userId?.phone}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: 10, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{o.deliveryAddress}</div>
                      </td>
                      <td style={{ padding: "6px 12px" }}>
                        {o.type === "borrow" ? (
                          <span className="badge badge-medium" style={{ background: "var(--info-light)", color: "var(--info)", fontSize: 11, padding: "2px 6px" }}>Mượn sách</span>
                        ) : (
                          <span className="badge badge-medium" style={{ background: "var(--warning-light)", color: "var(--warning)", fontSize: 11, padding: "2px 6px" }}>Mua sách</span>
                        )}
                      </td>
                      <td style={{ padding: "6px 12px" }}>
                        {getStatusBadge(o.status, o.type)}
                      </td>
                      <td style={{ padding: "6px 12px", textAlign: "right" }}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          {o.type === "buy" ? (
                            <>
                              {o.status === "pending" && <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "processing")}>Đóng gói</button>}
                              {o.status === "processing" && <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "delivering")}>Giao hàng</button>}
                              {o.status === "delivering" && <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "completed")}>Hoàn thành</button>}
                              {o.status !== "completed" && o.status !== "cancelled" && <button className="btn btn-danger btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "cancelled")}>Hủy</button>}
                            </>
                          ) : (
                            <>
                              {o.status === "pending" && <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "delivering")}>Giao sách</button>}
                              {o.status === "delivering" && <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "delivered")}>Đã nhận</button>}
                              {o.status === "delivered" && <button className="btn btn-warning btn-sm" style={{ background: "var(--warning)", color: "#fff", border: "none" }} onClick={() => handleUpdateStatus(o._id, o.type, "returning")}>Thu hồi</button>}
                              {o.status === "returning" && <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(o._id, o.type, "returned")}>Đã thu hồi</button>}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {orders.map((o) => {
                const firstBook = o.items && o.items[0] && o.items[0].bookId;
                const moreCount = o.items ? o.items.length - 1 : 0;
                
                return (
                  <div key={o._id} style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", display: "flex", gap: 24 }}>
                    <div style={{ width: 90, height: 130, borderRadius: "var(--radius-sm)", background: "var(--bg-hover)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, flexShrink: 0, overflow: "hidden", position: "relative", boxShadow: "var(--shadow-sm)" }}>
                      {firstBook?.coverImage ? (
                        <img src={getCoverUrl(firstBook.coverImage)} alt={firstBook.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        o.type === "buy" ? "🛍️" : "📚"
                      )}
                      {moreCount > 0 && (
                        <div style={{ position: "absolute", bottom: 0, right: 0, background: "rgba(0,0,0,0.7)", color: "#fff", padding: "2px 8px", fontSize: 12, borderTopLeftRadius: 8 }}>
                          +{moreCount}
                        </div>
                      )}
                    </div>
                    
                    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, alignItems: "flex-start" }}>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
                            {o.type === "borrow" ? (
                              <span className="badge badge-medium" style={{ background: "var(--info-light)", color: "var(--info)", fontSize: 11 }}>Đơn mượn</span>
                            ) : (
                              <span className="badge badge-medium" style={{ background: "var(--warning-light)", color: "var(--warning)", fontSize: 11 }}>Đơn mua</span>
                            )}
                            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Mã đơn: {o._id.substring(o._id.length - 8).toUpperCase()}</span>
                          </div>
                          <h4 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 4px 0", color: "var(--text-main)" }}>
                            {firstBook?.title || "Sách không xác định"} {moreCount > 0 && ` và ${moreCount} sản phẩm khác`}
                          </h4>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontWeight: 700, color: "var(--warning)", fontSize: 18 }}>
                            {o.type === "buy" ? `${(o.totalPrice || 0).toLocaleString("vi-VN")}đ` : "Miễn phí"}
                          </div>
                          <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
                            {o.items?.reduce((acc, item) => acc + item.quantity, 0) || 0} sản phẩm
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
                        {o.type === "borrow" ? "Ngày mượn" : "Ngày đặt"}: <span style={{ fontWeight: 500, color: "var(--text-main)" }}>{new Date(o.createdAt).toLocaleDateString("vi-VN")}</span>
                        {o.type === "borrow" && o.dueDate && (
                           <> | Hạn trả: <span style={{ fontWeight: 500, color: "var(--text-main)" }}>{new Date(o.dueDate).toLocaleDateString("vi-VN")}</span></>
                        )}
                      </div>
                      
                      <div style={{ padding: 12, background: "var(--bg-body)", borderRadius: "var(--radius-sm)", marginBottom: 16, display: "flex", flexDirection: "column", gap: 4 }}>
                        <div style={{ fontSize: 13, display: "flex", gap: 8 }}><span style={{ color: "var(--text-muted)", width: 90 }}>Người nhận:</span> <span style={{ fontWeight: 500 }}>{o.userId?.name || o.guestName || user?.name || "Khách vãng lai"}</span></div>
                        <div style={{ fontSize: 13, display: "flex", gap: 8 }}><span style={{ color: "var(--text-muted)", width: 90 }}>Điện thoại:</span> <span style={{ fontWeight: 500 }}>{o.deliveryPhone || user?.phone || "Chưa cung cấp"}</span></div>
                        <div style={{ fontSize: 13, display: "flex", gap: 8 }}><span style={{ color: "var(--text-muted)", width: 90 }}>Địa chỉ giao:</span> <span style={{ fontWeight: 500 }}>{o.deliveryAddress}</span></div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          {getStatusBadge(o.status, o.type)}
                        </div>
                        <div style={{ display: "flex", gap: 12 }}>
                          {!isAdmin && o.status === "pending" && (
                            <button className="btn btn-danger btn-sm" onClick={() => handleCancelUserOrder(o._id, o.type)}>
                              Hủy đơn
                            </button>
                          )}
                          <button className="btn btn-primary btn-sm" onClick={() => setSelectedOrder(o)}>
                            📍 Theo dõi đơn hàng
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3 className="modal-title">Chi tiết đơn {selectedOrder.type === "buy" ? "Mua Sách" : "Mượn Sách"}</h3>
              <button className="modal-close" onClick={() => setSelectedOrder(null)}>×</button>
            </div>
            <div className="modal-body" style={{ maxHeight: "60vh", overflowY: "auto", padding: "0 24px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, margin: "16px 0" }}>
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} style={{ display: "flex", gap: 16, alignItems: "center", paddingBottom: 16, borderBottom: "1px solid var(--border-light)" }}>
                    <div style={{ width: 48, height: 68, borderRadius: 4, overflow: "hidden", background: "var(--bg-hover)", flexShrink: 0 }}>
                      {item.bookId?.coverImage ? (
                        <img src={getCoverUrl(item.bookId.coverImage)} alt={item.bookId.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>?</div>
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: "var(--text-main)" }}>{item.bookId?.title}</div>
                      <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Số lượng: {item.quantity}</div>
                      {selectedOrder.type === "buy" && (
                        <div style={{ fontSize: 13, color: "var(--warning)", fontWeight: 500 }}>{(item.bookId?.price || 0).toLocaleString("vi-VN")}đ / cuốn</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {selectedOrder.trackingTimeline && selectedOrder.trackingTimeline.length > 0 ? (
                <div style={{ marginTop: 24, padding: 16, background: "var(--bg-hover)", borderRadius: "var(--radius-md)" }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Lịch sử giao hàng</h4>
                  <div className="tracking-timeline">
                    {selectedOrder.trackingTimeline.map((track, i) => (
                      <div key={i} className={`tracking-item ${i === selectedOrder.trackingTimeline.length - 1 ? 'active' : ''}`}>
                        <div className="tracking-dot"></div>
                        <div className="tracking-time">{new Date(track.timestamp).toLocaleString("vi-VN")}</div>
                        <div className="tracking-content">{track.message}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 24, padding: 16, background: "var(--bg-hover)", borderRadius: "var(--radius-md)" }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Lịch sử giao hàng</h4>
                  <div className="tracking-timeline">
                    <div className="tracking-item active">
                      <div className="tracking-dot"></div>
                      <div className="tracking-time">{new Date(selectedOrder.createdAt).toLocaleString("vi-VN")}</div>
                      <div className="tracking-content">
                        {selectedOrder.status === 'pending' ? 'Đơn hàng đang chờ xử lý.' : 'Trạng thái: ' + selectedOrder.status}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer" style={{ padding: 24, borderTop: "1px solid var(--border-light)", display: "flex", justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setSelectedOrder(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
