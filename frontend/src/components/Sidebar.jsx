import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const canManage = user?.role === "admin" || user?.role === "librarian";

  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("Lỗi lấy thông báo:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = async (id, link) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
      if (link) navigate(link);
      setShowNotif(false);
    } catch (err) {
      console.error(err);
    }
  };

  const nav = [
    { label: "Danh mục sách", path: "/books", icon: "📚" },
    { label: "Chợ đổi sách", path: "/swaps", icon: "♻️" },
    ...(canManage ? [
      { label: "Quản lý đổi sách (Admin)", path: "/admin/swaps", icon: "🚚" },
      { label: "Mượn trả", path: "/borrows", icon: "🔄" },
      { label: "Thành viên", path: "/members", icon: "👥" },
      { label: "Thống kê", path: "/statistics", icon: "📊" },
      { label: "Danh sách đặt trước", path: "/reservations", icon: "📋" },
      { label: "Đơn mua sách", path: "/orders", icon: "📦" },
      { label: "Quản lý Hỗ trợ", path: "/support", icon: "💬" },
    ] : [
      { label: "Sách đổi của tôi", path: "/my-swaps", icon: "📦" },
      { label: "Sách đã mượn", path: "/borrows", icon: "📖" },
      { label: "Đơn mua sách", path: "/orders", icon: "📦" },
      { label: "Liên hệ Admin", path: "/support", icon: "💬" },
      { label: "Hồ sơ của tôi", path: "/profile", icon: "👤" },
    ]),
  ];

  return (
    <aside className="app-sidebar">
      <div className="app-brand" onClick={() => navigate("/books")} style={{ cursor: "pointer" }}>
        <div className="app-brand-icon">L</div>
        <div>
          <div className="app-brand-mark">Thư Viện</div>
          <div className="app-brand-tag">Library System</div>
        </div>
      </div>
      
      <nav className="app-nav">
        {nav.map((item, idx) => (
          <button
            key={item.path || idx}
            className={`app-nav-btn ${item.path && location.pathname === item.path ? "active" : ""}`}
            onClick={() => {
              if (item.action === "openChatbot") {
                window.dispatchEvent(new Event("openChatbot"));
              } else if (item.path) {
                navigate(item.path);
              }
            }}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}

        <div style={{ marginTop: 8 }}>
          <button className="app-nav-btn" onClick={() => setShowNotif(!showNotif)}>
            <span>🔔</span>
            Thông báo
              {unreadCount > 0 && (
                <span style={{ background: "var(--danger)", color: "#fff", fontSize: 11, padding: "2px 6px", borderRadius: 10, marginLeft: "auto", fontWeight: "bold" }}>
                  {unreadCount}
                </span>
              )}
          </button>
        </div>
      </nav>

      {/* Notification Drawer Overlay */}
      {showNotif && (
        <div 
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 9998 }}
          onClick={() => setShowNotif(false)}
        />
      )}

      {/* Notification Drawer */}
      <div style={{
        position: "fixed", top: 0, right: showNotif ? 0 : "-400px", bottom: 0, width: 380,
        background: "var(--bg-card)", boxShadow: "-5px 0 25px rgba(0,0,0,0.1)", zIndex: 9999,
        transition: "right 0.3s cubic-bezier(0.16, 1, 0.3, 1)", display: "flex", flexDirection: "column"
      }}>
        <div style={{ padding: "20px 24px", background: "var(--bg-hover)", borderBottom: "1px solid var(--border-light)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "var(--text-main)" }}>Thông báo</h3>
          <button onClick={() => setShowNotif(false)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "var(--text-muted)" }}>✕</button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
          {notifications.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", fontSize: 14 }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>📭</div>
              Không có thông báo nào.
            </div>
          ) : (
            notifications.map(n => (
              <div 
                key={n._id} 
                onClick={() => markAsRead(n._id, n.link)}
                style={{ 
                  padding: "16px 24px", borderBottom: "1px solid var(--border-light)", cursor: "pointer",
                  background: n.isRead ? "var(--bg-card)" : "var(--primary-light)",
                  transition: "background 0.2s"
                }}
              >
                <p style={{ fontSize: 14, color: "var(--text-main)", marginBottom: 8, lineHeight: 1.5 }}>{n.message}</p>
                <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500 }}>{new Date(n.createdAt).toLocaleString("vi-VN")}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="app-user-section">
        <div className="app-user-info">
          <span className="app-user-name">{user?.name}</span>
          <span className="app-user-role">{user?.role}</span>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ width: "100%" }} onClick={logout}>Đăng xuất</button>
      </div>
    </aside>
  );
}
