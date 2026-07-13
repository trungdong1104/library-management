import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Members() {
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState(null);
  const { user } = useAuth();

  const fetchMembers = async () => {
    const res = await api.get("/members");
    setMembers(res.data);
  };

  useEffect(() => { fetchMembers(); }, []);

  const handleSelect = async (id) => {
    if (selected?.member._id === id) { setSelected(null); return; }
    const res = await api.get(`/members/${id}`);
    setSelected(res.data);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa thành viên "${name}"?`)) return;
    try {
      await api.delete(`/members/${id}`);
      setMessage({ type: "success", text: "Đã xóa thành viên." });
      if (selected?.member._id === id) setSelected(null);
      fetchMembers();
    } catch (err) {
      setMessage({ type: "error", text: "Xóa thất bại." });
    }
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Quản lý thành viên</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>{members.length} thành viên đã đăng ký</p>
        </div>
      </div>

      {message && <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>{message.text}</div>}

      {members.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <p className="empty-state-title">Chưa có thành viên nào</p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>SĐT</th>
                <th>Email</th>
                <th>Ngày tham gia</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <React.Fragment key={m._id}>
                  <tr>
                    <td style={{ fontWeight: 500, color: "var(--text-main)" }}>{m.name}</td>
                    <td style={{ color: "var(--text-main)" }}>{m.phone || "-"}</td>
                    <td style={{ color: "var(--text-muted)" }}>{m.email}</td>
                    <td>{new Date(m.createdAt).toLocaleDateString("vi-VN")}</td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleSelect(m._id)}>
                          {selected?.member._id === m._id ? "Ẩn" : "Chi tiết"}
                        </button>
                        {user?.role === "admin" && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m._id, m.name)}>Xóa</button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {selected?.member._id === m._id && (
                    <tr style={{ background: "var(--bg-hover)" }}>
                      <td colSpan="5" style={{ padding: "24px 32px" }}>
                        <div style={{ marginBottom: 24, padding: 16, background: "var(--bg-body)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-light)" }}>
                          <p style={{ margin: "0 0 8px 0", color: "var(--text-muted)", fontSize: 13, fontWeight: 600, textTransform: "uppercase" }}>Thông tin liên hệ</p>
                          <p style={{ margin: 0, color: "var(--text-main)" }}><strong>Địa chỉ:</strong> {selected.member.address || "Chưa cập nhật"}</p>
                          <p style={{ margin: "4px 0 0 0", color: "var(--text-main)" }}><strong>SĐT:</strong> {selected.member.phone || "Chưa cập nhật"}</p>
                        </div>
                        <h4 style={{ fontFamily: "var(--font-display)", marginBottom: 16 }}>Lịch sử mượn sách ({selected.borrows.length} lượt)</h4>
                        {selected.borrows.length === 0 ? (
                          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Chưa mượn sách nào.</p>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {selected.borrows.map((b) => (
                              <div key={b._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--bg-card)", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-light)" }}>
                                <span style={{ fontWeight: 500 }}>{b.bookId?.title}</span>
                                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                  <span style={{ color: "var(--text-muted)", fontSize: 13 }}>{new Date(b.borrowDate).toLocaleDateString("vi-VN")}</span>
                                  <span className={`badge ${b.status === "returned" ? "badge-ok" : "badge-low"}`}>
                                    {b.status === "returned" ? "Đã trả" : "Đang mượn"}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
