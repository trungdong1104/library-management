import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Members() {
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [messageModal, setMessageModal] = useState({ isOpen: false, user: null, subject: "", message: "" });
  const { user } = useAuth();

  const filteredMembers = members.filter(m => {
    const nameStr = m.name || "";
    const emailStr = m.email || "";
    return nameStr.toLowerCase().includes(searchTerm.toLowerCase()) || 
           emailStr.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const fetchMembers = async () => {
    const res = await api.get("/members");
    setMembers(res.data);
  };

  useEffect(() => { fetchMembers(); }, []);

  const handleSelect = async (id) => {
    if (selected?.member._id === id) { setSelected(null); return; }
    try {
      const res = await api.get(`/members/${id}`);
      setSelected(res.data);
      setMessage(null);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Không thể tải thông tin chi tiết: " + (err.response?.data?.message || err.message) });
    }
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

  const handleRoleChange = async (id, newRole) => {
    try {
      await api.put(`/members/${id}/role`, { role: newRole });
      setMessage({ type: "success", text: `Đã thay đổi quyền thành ${newRole === 'librarian' ? 'Thủ thư' : 'Thành viên'}.` });
      fetchMembers();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Cập nhật quyền thất bại." });
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageModal.subject || !messageModal.message) return;
    try {
      await api.post("/tickets/admin", {
        userId: messageModal.user._id,
        subject: messageModal.subject,
        message: messageModal.message
      });
      setMessage({ type: "success", text: `Đã gửi tin nhắn cho ${messageModal.user.name}` });
      setMessageModal({ isOpen: false, user: null, subject: "", message: "" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Gửi tin nhắn thất bại." });
    }
  };

  return (
    <>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="section-title">Quản lý thành viên</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>{members.length} thành viên đã đăng ký</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <input 
            type="text" 
            placeholder="🔍 Tìm tên hoặc email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: "8px 16px", borderRadius: "20px", border: "1px solid var(--border-light)", outline: "none", width: 250 }}
          />
        </div>
      </div>

      {message && <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>{message.text}</div>}

      {filteredMembers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <p className="empty-state-title">{searchTerm ? "Không tìm thấy thành viên nào" : "Chưa có thành viên nào"}</p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Ngày tham gia</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((m) => (
                <React.Fragment key={m._id}>
                  <tr>
                    <td
                      style={{ fontWeight: 500, color: "var(--text-main)", cursor: "pointer", textDecoration: "underline", userSelect: "none" }}
                      onClick={() => handleSelect(m._id)}
                      title="Nhấn để xem chi tiết"
                    >
                      {m.name}
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>{m.email}</td>
                    <td style={{ textTransform: "capitalize" }}>
                      {m.role === "librarian" ? (
                        <span className="badge badge-warning">Thủ thư</span>
                      ) : (
                        <span className="badge badge-info">Thành viên</span>
                      )}
                    </td>
                    <td>{new Date(m.createdAt).toLocaleDateString("vi-VN")}</td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        {user?.role === "admin" && (
                          <select 
                            value={m.role}
                            onChange={(e) => handleRoleChange(m._id, e.target.value)}
                            className="btn btn-sm"
                            style={{ padding: "4px 8px", background: "var(--bg-hover)", border: "1px solid var(--border-light)", outline: "none", cursor: "pointer", borderRadius: "var(--radius-sm)" }}
                          >
                            <option value="member">Thành viên</option>
                            <option value="librarian">Thủ thư</option>
                          </select>
                        )}
                        <button className="btn btn-ghost btn-sm" onClick={() => handleSelect(m._id)}>
                          {selected?.member._id === m._id ? "Ẩn" : "Chi tiết"}
                        </button>
                        {user?.role === "admin" && (
                          <>
                            <button 
                              className="btn btn-primary btn-sm" 
                              style={{ background: "var(--info-light)", color: "var(--info)", border: "none" }}
                              onClick={() => setMessageModal({ isOpen: true, user: m, subject: "", message: "" })}
                            >Nhắn tin</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m._id, m.name)}>Xóa</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                  {selected?.member._id === m._id && (
                    <tr style={{ background: "var(--bg-hover)" }}>
                      <td colSpan="4" style={{ padding: "24px 32px" }}>
                        <h4 style={{ fontFamily: "var(--font-display)", marginBottom: 16 }}>Lịch sử mượn sách ({selected.borrows.length} lượt)</h4>
                        {selected.borrows.length === 0 ? (
                          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Chưa mượn sách nào.</p>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {selected.borrows.map((b) => (
                              <div key={b._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--bg-card)", padding: "12px 16px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-light)" }}>
                                <span style={{ fontWeight: 500 }}>{b.books?.map(item => item.bookId?.title).filter(Boolean).join(", ")}</span>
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

      {/* Message Modal */}
      {messageModal.isOpen && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
          animation: "fadeIn 0.2s ease-out"
        }}>
          <div style={{
            background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500,
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16, color: "var(--text-main)" }}>Gửi tin nhắn cho {messageModal.user?.name}</h3>
            <form onSubmit={handleSendMessage}>
              <div className="field">
                <label>Chủ đề</label>
                <input 
                  type="text" 
                  value={messageModal.subject} 
                  onChange={(e) => setMessageModal({ ...messageModal, subject: e.target.value })} 
                  required 
                  placeholder="Ví dụ: Nhắc nhở trả sách..."
                />
              </div>
              <div className="field">
                <label>Nội dung</label>
                <textarea 
                  rows={4}
                  value={messageModal.message} 
                  onChange={(e) => setMessageModal({ ...messageModal, message: e.target.value })} 
                  required 
                  placeholder="Nội dung tin nhắn..."
                />
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 24, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-ghost" onClick={() => setMessageModal({ isOpen: false, user: null, subject: "", message: "" })}>Hủy</button>
                <button type="submit" className="btn btn-primary">Gửi</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
