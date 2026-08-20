import { useEffect, useState } from "react";
import returnService from "../services/returnService";

const STATUS = {
  pending: { label: "Chờ duyệt", cls: "badge-low" },
  approved: { label: "Đã duyệt", cls: "badge-medium" },
  picking: { label: "Shipper đang lấy", cls: "badge-high" },
  completed: { label: "Đã hoàn tất", cls: "badge-ok" },
};

export default function AdminReturn() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await returnService.getAdminReturns();
      setRequests(data);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Lỗi tải dữ liệu" });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      if (action === "approve") {
        await returnService.approveReturn(id);
        setMessage({ type: "success", text: "Đã duyệt yêu cầu!" });
      } else if (action === "ship") {
        await returnService.shipReturn(id);
        setMessage({ type: "success", text: "Đã điều phối Shipper đi thu hồi sách!" });
      } else if (action === "complete") {
        await returnService.completeReturn(id);
        setMessage({ type: "success", text: "Đã hoàn tất trả sách và nhận tiền!" });
      } else if (action === "payment") {
        await returnService.updatePaymentStatus(id);
        setMessage({ type: "success", text: "Đã cập nhật trạng thái thanh toán!" });
      }
      window.dispatchEvent(new Event("refreshAdminBadges"));
      fetchRequests();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Thao tác thất bại." });
    }
  };

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <>
      <div className="section-header">
        <h2 className="section-title">Quản lý Yêu cầu trả sách (Admin)</h2>
      </div>

      {message && (
        <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>
          {message.text}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">Chưa có yêu cầu trả sách nào</p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Người dùng</th>
                <th>Sách & Địa chỉ</th>
                <th>Phí / Thanh toán</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{req.userId?.name}</div>
                    <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{req.phone}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 13, marginBottom: 4 }}>
                      <strong>Sách: </strong> 
                      {req.listBooks.map(b => b.bookId?.title).join(", ")}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-muted)", maxWidth: 200 }}>
                      <strong>ĐC: </strong> {req.address}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--warning)" }}>{req.fee.toLocaleString("vi-VN")}đ</div>
                    <div style={{ fontSize: 12, color: req.paymentStatus === "paid" ? "var(--success)" : "var(--text-muted)" }}>
                      {req.paymentMethod === "cash" ? "Tiền mặt" : "CK"} - {req.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${STATUS[req.status]?.cls}`}>{STATUS[req.status]?.label}</span>
                  </td>
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {req.status === "pending" && (
                        <button className="btn btn-sm btn-primary" onClick={() => handleAction(req._id, "approve")}>Duyệt yêu cầu</button>
                      )}
                      {req.status === "approved" && (
                        <button className="btn btn-sm btn-warning" style={{ color: "#fff", border: "none" }} onClick={() => handleAction(req._id, "ship")}>
                          Điều Shipper
                        </button>
                      )}
                      {req.status === "picking" && (
                        <button className="btn btn-sm btn-success" style={{ background: "var(--success)", color: "#fff", border: "none" }} onClick={() => handleAction(req._id, "complete")}>
                          Xác nhận Hoàn tất
                        </button>
                      )}
                      {req.status === "completed" && req.paymentStatus === "pending" && (
                        <button className="btn btn-sm btn-outline-success" onClick={() => handleAction(req._id, "payment")}>
                          Xác nhận đã nhận tiền
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
