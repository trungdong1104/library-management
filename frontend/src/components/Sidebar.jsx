import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import api from "../services/api";
import socket from "../services/socket";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const canManage = user?.role === "admin" || user?.role === "librarian";

  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [adminBadges, setAdminBadges] = useState({ orders: 0, borrows: 0, returns: 0, support: 0 });

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("Lỗi lấy thông báo:", err);
    }
  };

  const fetchAdminBadges = async () => {
    if (!canManage) return;
    try {
      const res = await api.get("/stats/admin-badges");
      setAdminBadges(res.data);
    } catch (err) {
      console.error("Lỗi lấy admin badges:", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // 30s
      
      const onUpdate = () => fetchNotifications();
      socket.on("orders_updated", onUpdate);
      socket.on("borrows_updated", onUpdate);
      socket.on("tickets_updated", onUpdate);

      return () => {
        clearInterval(interval);
        socket.off("orders_updated", onUpdate);
        socket.off("borrows_updated", onUpdate);
        socket.off("tickets_updated", onUpdate);
      };
    }
  }, [user]);

  useEffect(() => {
    if (canManage) {
      fetchAdminBadges();
      const interval = setInterval(fetchAdminBadges, 30000);
      
      const handleRefresh = () => fetchAdminBadges();
      window.addEventListener("refreshAdminBadges", handleRefresh);
      
      socket.on("orders_updated", handleRefresh);
      socket.on("borrows_updated", handleRefresh);
      socket.on("tickets_updated", handleRefresh);
      
      return () => {
        clearInterval(interval);
        window.removeEventListener("refreshAdminBadges", handleRefresh);
        socket.off("orders_updated", handleRefresh);
        socket.off("borrows_updated", handleRefresh);
        socket.off("tickets_updated", handleRefresh);
      };
    }
  }, [canManage]);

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
    { label: "Danh mục sách", path: "/books" }
  ];

  if (!user) {
    nav.push({ label: "Chợ đổi sách", path: "/swaps" });
  } else if (canManage) {
    nav.push(
      { label: "Danh sách đặt trước", path: "/reservations" },
      { label: "Mượn trả", path: "/borrows" },
      { label: "Quản lý Trả sách", path: "/admin/returns" },
      { label: "Đơn mua sách", path: "/orders" },
      { label: "Chợ đổi sách", path: "/swaps" },
      { label: "Quản lý Đổi sách", path: "/admin/swaps" },
      { label: "Quản lý Flash Sale", path: "/admin/flash-sale" },
      { label: "Thành viên", path: "/members" },
      { label: "Quản lý Hỗ trợ", path: "/support" },
      { label: "Thống kê", path: "/statistics" }
    );
  } else {
    nav.push(
      { label: "Sách đã mượn", path: "/borrows" },
      { label: "Yêu cầu trả sách", path: "/returns" },
      { label: "Theo dõi đơn hàng", path: "/orders" },
      { label: "Chợ đổi sách", path: "/swaps" },
      { label: "Sách đổi của tôi", path: "/my-swaps" }
    );
  }

  return (
    <>
      <aside className="app-sidebar">
        <div className="app-brand" onClick={() => navigate("/books")} style={{ cursor: "pointer" }}>
          <div className="app-brand-mark" style={{ fontFamily: "'Brush Script MT', cursive", fontSize: "40px", color: "#ff4b2b", fontWeight: 400 }}>Thư Viện</div>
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <span>{item.label}</span>
              {canManage && item.path === "/orders" && adminBadges.orders > 0 && <span className="nav-badge">{adminBadges.orders}</span>}
              {canManage && item.path === "/borrows" && adminBadges.borrows > 0 && <span className="nav-badge">{adminBadges.borrows}</span>}
              {canManage && item.path === "/admin/returns" && adminBadges.returns > 0 && <span className="nav-badge">{adminBadges.returns}</span>}
              {canManage && item.path === "/support" && adminBadges.support > 0 && <span className="nav-badge">{adminBadges.support}</span>}
            </div>
          </button>
        ))}


      </nav>

      <div className="app-user-section" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {user && (
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            {!canManage && (
              <>
                <button onClick={() => navigate("/cart")} title="Giỏ sách" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-main)", padding: "4px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                </button>
                <button onClick={() => navigate("/support")} title="Liên hệ Admin" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-main)", padding: "4px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                  </svg>
                </button>
              <button onClick={() => setShowNotif(!showNotif)} title="Thông báo" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-main)", padding: "4px", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                {unreadCount > 0 && (
                  <span style={{ position: "absolute", top: 0, right: 0, background: "var(--danger)", color: "#fff", fontSize: 10, padding: "2px 5px", borderRadius: 10, fontWeight: "bold", transform: "translate(25%, -25%)" }}>
                    {unreadCount}
                  </span>
                )}
              </button>
            </>
            )}
          </div>
        )}
        {user ? (
          <>
            <div 
              className="app-user-info" 
              onClick={() => navigate("/profile")} 
              style={{ cursor: "pointer", padding: "4px 8px", borderRadius: "var(--radius-sm)", transition: "background 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg-hover)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
              title="Xem hồ sơ cá nhân"
            >
              <div style={{ overflow: "hidden", display: "flex", alignItems: "center", gap: 8 }}>
                <span className="app-user-name" style={{ display: "block", fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</span>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={logout} style={{ padding: "6px 10px" }}>Đăng xuất</button>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "row", gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={() => navigate("/login")}>Đăng nhập</button>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/register")}>Đăng ký</button>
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
