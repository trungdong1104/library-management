import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import socket from "../services/socket";

export default function Support() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "librarian";

  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [replyText, setReplyText] = useState({});

  const fetchTickets = async () => {
    try {
      const res = await api.get("/tickets");
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTickets();
    
    if (isAdmin) {
      api.get("/members").then(res => setUsers(res.data)).catch(console.error);
    }
    
    socket.on("tickets_updated", fetchTickets);

    return () => {
      socket.off("tickets_updated", fetchTickets);
    };
  }, [isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (isAdmin) {
        if (!selectedUserId) return setError("Vui lòng chọn người dùng.");
        await api.post("/tickets/admin", { userId: selectedUserId, subject, message });
        setSuccess("Đã gửi tin nhắn cho người dùng!");
        setSelectedUserId("");
      } else {
        await api.post("/tickets", { subject, message });
        setSuccess("Gửi yêu cầu thành công!");
      }
      setSubject("");
      setMessage("");
      fetchTickets();
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi khi gửi yêu cầu/tin nhắn.");
    }
  };

  const handleReply = async (id) => {
    const text = replyText[id];
    if (!text) return;
    try {
      await api.put(`/tickets/${id}/reply`, { replyMessage: text });
      setReplyText({ ...replyText, [id]: "" });
      window.dispatchEvent(new Event("refreshAdminBadges"));
      fetchTickets();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === "open" ? "resolved" : "open";
      await api.put(`/tickets/${id}/status`, { status: newStatus });
      window.dispatchEvent(new Event("refreshAdminBadges"));
      fetchTickets();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa cuộc nói chuyện này không?")) return;
    try {
      await api.delete(`/tickets/${id}`);
      window.dispatchEvent(new Event("refreshAdminBadges"));
      fetchTickets();
    } catch (err) {
      console.error("Lỗi xóa ticket:", err);
      alert("Xóa thất bại");
    }
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">{isAdmin ? "Quản lý Hỗ trợ" : "Hỗ trợ & Liên hệ"}</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
            {isAdmin ? "Danh sách yêu cầu cần giải đáp" : "Gửi thắc mắc hoặc báo cáo cho Quản trị viên"}
          </p>
        </div>
      </div>

      <div className="form-card" style={{ marginBottom: 40 }}>
        <p className="form-section-title">{isAdmin ? "Gửi tin nhắn mới cho người dùng" : "Gửi yêu cầu mới"}</p>
        <form onSubmit={handleSubmit}>
          {isAdmin && (
            <div className="field">
              <label>Gửi đến người dùng</label>
              <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} required>
                <option value="">-- Chọn người dùng --</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>
          )}
          <div className="field">
            <label>Chủ đề</label>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} required placeholder={isAdmin ? "Ví dụ: Nhắc nhở trả sách..." : "Ví dụ: Xin gia hạn sách..."} />
          </div>
          <div className="field">
            <label>Nội dung</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} required placeholder={isAdmin ? "Nội dung tin nhắn..." : "Mô tả chi tiết yêu cầu của bạn..."} />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          <button type="submit" className="btn btn-primary" style={{ marginTop: 16 }}>{isAdmin ? "Gửi tin nhắn" : "Gửi yêu cầu"}</button>
        </form>
      </div>

      <div>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16, color: "var(--text-main)" }}>
          {isAdmin ? "Danh sách Ticket" : "Lịch sử yêu cầu của bạn"}
        </h3>
        
        {tickets.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Chưa có yêu cầu nào.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {tickets.map(t => (
              <div key={t._id} style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-light)",
                borderRadius: "var(--radius-lg)",
                padding: 20
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <h4 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-main)", marginBottom: 4 }}>{t.subject}</h4>
                    <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      {isAdmin && <span style={{ fontWeight: 500, color: "var(--primary)" }}>Từ: {t.userId?.name} • </span>}
                      {new Date(t.createdAt).toLocaleString("vi-VN")}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span className={`badge ${t.status === "resolved" ? "badge-ok" : "badge-low"}`}>
                      {t.status === "resolved" ? "Đã giải quyết" : "Đang mở"}
                    </span>
                    {isAdmin && (
                      <div style={{ display: "flex", gap: 8 }}>
                        <button 
                          className="btn btn-ghost btn-sm" 
                          style={{ border: "1px solid var(--border-light)" }}
                          onClick={() => handleToggleStatus(t._id, t.status)}
                        >
                          {t.status === "resolved" ? "Mở lại" : "Đóng Ticket"}
                        </button>
                        <button 
                          className="btn btn-sm btn-danger" 
                          style={{ background: "var(--danger-light)", color: "var(--danger)", border: "none" }}
                          onClick={() => handleDelete(t._id)}
                        >
                          Xóa
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Luồng chat (Chat thread) */}
                <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
                  {/* Tin nhắn gốc */}
                  <div style={{ 
                    background: t.createdByAdmin ? "var(--primary-light)" : "var(--bg-body)", 
                    padding: 12, 
                    borderRadius: "var(--radius-md)", 
                    borderLeft: t.createdByAdmin ? "4px solid var(--primary)" : "none",
                    color: "var(--text-main)",
                    alignSelf: t.createdByAdmin ? "flex-end" : "flex-start",
                    maxWidth: "90%"
                  }}>
                    <p style={{ fontSize: 12, color: t.createdByAdmin ? "var(--primary)" : "var(--text-muted)", fontWeight: 600, marginBottom: 4 }}>
                      {t.createdByAdmin ? "Admin:" : "Người dùng:"}
                    </p>
                    {t.message}
                  </div>

                  {/* Tin nhắn phản hồi cũ (Backward compatibility) */}
                  {t.replyMessage && (
                    <div style={{ background: "var(--primary-light)", padding: 12, borderRadius: "var(--radius-md)", borderLeft: "4px solid var(--primary)", alignSelf: "flex-end", maxWidth: "90%" }}>
                      <p style={{ fontSize: 12, color: "var(--primary)", fontWeight: 600, marginBottom: 4 }}>Admin:</p>
                      <p style={{ color: "var(--text-main)", margin: 0 }}>{t.replyMessage}</p>
                    </div>
                  )}

                  {/* Lịch sử chat liên tục */}
                  {t.replies && t.replies.map((reply, idx) => {
                    const isUser = reply.senderRole === "user";
                    return (
                      <div key={idx} style={{ 
                        background: isUser ? "var(--bg-body)" : "var(--primary-light)", 
                        padding: 12, 
                        borderRadius: "var(--radius-md)", 
                        borderLeft: isUser ? "4px solid var(--text-muted)" : "4px solid var(--primary)",
                        alignSelf: isUser ? "flex-start" : "flex-end",
                        maxWidth: "90%"
                      }}>
                        <p style={{ fontSize: 12, color: isUser ? "var(--text-muted)" : "var(--primary)", fontWeight: 600, marginBottom: 4 }}>
                          {isUser ? "Người dùng:" : "Admin:"} 
                          <span style={{ fontSize: 10, fontWeight: 400, marginLeft: 8 }}>
                            {new Date(reply.createdAt).toLocaleTimeString("vi-VN")}
                          </span>
                        </p>
                        <p style={{ color: "var(--text-main)", margin: 0 }}>{reply.message}</p>
                      </div>
                    );
                  })}
                </div>

                {t.status === "open" ? (
                  <div style={{ display: "flex", gap: 8, marginTop: 12, borderTop: "1px solid var(--border-light)", paddingTop: 16 }}>
                    <input 
                      style={{ flex: 1, padding: "10px 14px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-light)" }}
                      placeholder="Nhập tin nhắn..." 
                      value={replyText[t._id] || ""} 
                      onChange={(e) => setReplyText({...replyText, [t._id]: e.target.value})}
                      onKeyDown={(e) => e.key === 'Enter' && handleReply(t._id)}
                    />
                    <button className="btn btn-primary" onClick={() => handleReply(t._id)}>Gửi</button>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 13, fontStyle: "italic", borderTop: "1px solid var(--border-light)", paddingTop: 16 }}>
                    Yêu cầu này đã được đóng.
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
