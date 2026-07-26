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
    if (!user) return;
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("Lỗi lấy thông báo:", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // 30s
      return () => clearInterval(interval);
    }
  }, [user]);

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

  let nav = [
    { label: "Danh mục sách", path: "/books", icon: "📚" }
  ];

  if (!user) {
    nav.push({ label: "Chợ đổi sách", path: "/swaps", icon: "♻️" });
  } else if (canManage) {
    nav.push(
      { label: "Danh sách đặt trước", path: "/reservations", icon: "📋" },
      { label: "Mượn trả", path: "/borrows", icon: "🔄" },
      { label: "Quản lý Trả sách", path: "/admin/returns", icon: "📦" },
      { label: "Đơn mua sách", path: "/orders", icon: "📦" },
      { label: "Chợ đổi sách", path: "/swaps", icon: "♻️" },
      { label: "Quản lý Đổi sách", path: "/admin/swaps", icon: "🔄" },
      { label: "Thành viên", path: "/members", icon: "👥" },
      { label: "Quản lý Hỗ trợ", path: "/support", icon: "💬" },
      { label: "Thống kê", path: "/statistics", icon: "📊" }
    );
  } else {
    nav.push(
      { label: "Giỏ sách", path: "/cart", icon: "🛒" },
      { label: "Sách đã mượn", path: "/borrows", icon: "📖" },
      { label: "Yêu cầu trả sách", path: "/returns", icon: "📝" },
      { label: "Đơn mua sách", path: "/orders", icon: "📦" },
      { label: "Chợ đổi sách", path: "/swaps", icon: "♻️" },
      { label: "Sách đổi của tôi", path: "/my-swaps", icon: "📦" },
      { label: "Liên hệ Admin", path: "/support", icon: "💬" }
    );
  }

  return (
    <>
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

        {user && (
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
        )}
      </nav>

      <div className="app-user-section">
        {user ? (
          <>
            <div 
              className="app-user-info" 
              onClick={() => navigate("/profile")} 
              style={{ cursor: "pointer", padding: "4px 8px", borderRadius: "var(--radius-sm)", transition: "background 0.2s", marginBottom: "8px" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg-hover)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
              title="Xem hồ sơ cá nhân"
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 14, background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>
                  👤
                </div>
                <div style={{ overflow: "hidden" }}>
                  <span className="app-user-name" style={{ display: "block", fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</span>
                  <span className="app-user-role" style={{ fontSize: 11, color: "var(--text-muted)", display: "block" }}>{user.role}</span>
                </div>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ width: "100%" }} onClick={logout}>Đăng xuất</button>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={() => navigate("/login")}>Đăng nhập</button>
            <button className="btn btn-ghost" style={{ width: "100%" }} onClick={() => navigate("/register")}>Đăng ký</button>
          </div>
        )}
      </div>
    </aside>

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
    </>
  );
}
