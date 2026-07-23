import { useEffect, useState } from "react";
import returnService from "../services/returnService";

const STATUS = {
  pending: { label: "Chờ duyệt", cls: "badge-low" },
  approved: { label: "Đã duyệt", cls: "badge-medium" },
  picking: { label: "Shipper đang lấy", cls: "badge-high" },
  completed: { label: "Đã hoàn tất", cls: "badge-ok" },
};

export default function ReturnList() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await returnService.getUserReturns();
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <>
      <div className="section-header">
        <h2 className="section-title">Yêu cầu trả sách của tôi</h2>
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Theo dõi tiến độ Shipper thu hồi sách</p>
      </div>

      {requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <p className="empty-state-title">Chưa có yêu cầu trả sách</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {requests.map((req) => (
            <div key={req._id} style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", display: "flex", justifyContent: "space-between" }}>
              
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
                    Tạo ngày: {new Date(req.createdAt).toLocaleDateString("vi-VN")}
                  </span>
                  <span className={`badge ${STATUS[req.status]?.cls}`}>{STATUS[req.status]?.label}</span>
                  {req.paymentStatus === "paid" ? (
                    <span className="badge badge-ok">Đã thanh toán phí</span>
                  ) : (
                    <span className="badge badge-low">Chưa thanh toán phí</span>
                  )}
                </div>

                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ fontSize: 15, marginBottom: 8 }}>Sách trả về:</h4>
                  <ul style={{ paddingLeft: 20, margin: 0, color: "var(--text-main)" }}>
                    {req.listBooks.map((item, idx) => (
                      <li key={idx}>
                        {item.bookId?.title} (SL: {item.quantity})
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ padding: 12, background: "var(--bg-body)", borderRadius: "var(--radius-sm)", display: "inline-block", minWidth: 300 }}>
                  <p style={{ margin: "0 0 4px 0", fontSize: 13 }}><strong>Địa chỉ lấy sách:</strong> {req.address}</p>
                  <p style={{ margin: "0 0 4px 0", fontSize: 13 }}><strong>SĐT liên hệ:</strong> {req.phone}</p>
                  <p style={{ margin: "0 0 4px 0", fontSize: 13 }}>
                    <strong>Thanh toán phí thu hồi:</strong> {req.fee.toLocaleString("vi-VN")}đ ({req.paymentMethod === "cash" ? "Tiền mặt" : "Chuyển khoản"})
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                {/* Visual Tracker */}
                <div style={{ padding: 16, background: "var(--bg-body)", borderRadius: "var(--radius-md)", width: 250 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Tiến độ</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ width: 12, height: 12, borderRadius: 6, background: "var(--success)" }}></div>
                      <span style={{ fontSize: 13 }}>Gửi yêu cầu</span>
                    </div>
                    <div style={{ width: 2, height: 10, background: "var(--border-light)", marginLeft: 5 }}></div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ width: 12, height: 12, borderRadius: 6, background: ["approved", "picking", "completed"].includes(req.status) ? "var(--success)" : "var(--border-light)" }}></div>
                      <span style={{ fontSize: 13 }}>Admin đã duyệt</span>
                    </div>
                    <div style={{ width: 2, height: 10, background: "var(--border-light)", marginLeft: 5 }}></div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ width: 12, height: 12, borderRadius: 6, background: ["picking", "completed"].includes(req.status) ? "var(--warning)" : "var(--border-light)" }}></div>
                      <span style={{ fontSize: 13 }}>Shipper đang đến</span>
                    </div>
                    <div style={{ width: 2, height: 10, background: "var(--border-light)", marginLeft: 5 }}></div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ width: 12, height: 12, borderRadius: 6, background: req.status === "completed" ? "var(--success)" : "var(--border-light)" }}></div>
                      <span style={{ fontSize: 13 }}>Hoàn tất trả sách</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </>
  );
}
