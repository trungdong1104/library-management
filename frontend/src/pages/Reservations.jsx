import { useEffect, useState } from "react";
import api from "../services/api";

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReservations = async () => {
    try {
      const res = await api.get("/reservations/all");
      setReservations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Danh sách "Đặt gạch" (Reservations)</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
            Quản lý những người dùng đang xếp hàng chờ sách
          </p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--text-muted)" }}>Đang tải...</p>
      ) : reservations.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p className="empty-state-title">Chưa có lượt đặt trước nào</p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Tên sách</th>
                <th>Người đặt</th>
                <th>Ngày đặt</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r._id}>
                  <td style={{ fontWeight: 500, color: "var(--text-main)" }}>
                    {r.bookId?.title || "(Đã xoá)"}
                  </td>
                  <td style={{ color: "var(--text-muted)" }}>{r.userId?.name}</td>
                  <td>{new Date(r.createdAt).toLocaleString("vi-VN")}</td>
                  <td>
                    <span
                      className={`badge ${
                        r.status === "pending"
                          ? "badge-low"
                          : r.status === "notified"
                          ? "badge-ok"
                          : "badge-none"
                      }`}
                    >
                      {r.status === "pending"
                        ? "Đang chờ"
                        : r.status === "notified"
                        ? "Đã báo (có sách)"
                        : "Hủy"}
                    </span>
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
