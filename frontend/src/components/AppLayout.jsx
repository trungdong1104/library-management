import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

export default function AppLayout({ children }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const canManage = user?.role === "admin" || user?.role === "librarian";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`app-container ${canManage ? "admin-layout" : ""}`}>
      <Sidebar />
      <main className="app-main">
        {children}
      </main>
      <Footer />
    </div>
  );
}
