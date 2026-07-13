import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const canManage = user?.role === "admin" || user?.role === "librarian";

  const nav = [
    { label: "Danh mục sách", path: "/books" },
    ...(canManage ? [
      { label: "Mượn trả", path: "/borrows" },
      { label: "Thành viên", path: "/members" },
      { label: "Thống kê", path: "/statistics" },
    ] : [
      { label: "Sách đã mượn", path: "/borrows" },
      { label: "Gợi ý AI", action: "openChatbot" },
    ]),
  ];

  return (
    <header className="app-header">
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div className="app-brand" onClick={() => navigate("/books")} style={{ cursor: "pointer" }}>
          <div className="app-brand-icon">T</div>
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
              {item.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="app-user">
        <span className="app-user-name">{user?.name}</span>
        <span className="app-user-role">{user?.role}</span>
        <div className="divider-v" />
        <button className="btn btn-on-dark btn-sm" onClick={logout}>Đăng xuất</button>
      </div>
    </header>
  );
}
