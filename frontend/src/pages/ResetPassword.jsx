import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../services/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    email: searchParams.get("email") || "",
    resetToken: searchParams.get("token") || "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.newPassword !== form.confirmPassword) {
      return setError("Mật khẩu xác nhận không khớp.");
    }
    if (form.newPassword.length < 6) {
      return setError("Mật khẩu phải có ít nhất 6 ký tự.");
    }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email: form.email,
        resetToken: form.resetToken,
        newPassword: form.newPassword,
      });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setError(err.response?.data?.message || "Mã xác nhận không hợp lệ hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-logo">T</div>
        <p className="auth-eyebrow">Hệ thống thư viện</p>
        <h1 className="auth-title">Đặt lại mật khẩu</h1>

        {success ? (
          <>
            <div className="alert alert-success">
              Đặt lại mật khẩu thành công! Đang chuyển về trang đăng nhập...
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="example@email.com" />
            </div>
            <div className="field">
              <label>Mã xác nhận</label>
              <input
                name="resetToken"
                value={form.resetToken}
                onChange={handleChange}
                required
                placeholder="Nhập mã 6 số"
                style={{ fontFamily: "var(--font-mono)", fontSize: 20, letterSpacing: "0.2em", textAlign: "center" }}
              />
            </div>
            <div className="field">
              <label>Mật khẩu mới</label>
              <input name="newPassword" type="password" value={form.newPassword} onChange={handleChange} required placeholder="Tối thiểu 6 ký tự" />
            </div>
            <div className="field">
              <label>Xác nhận mật khẩu</label>
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required placeholder="Nhập lại mật khẩu mới" />
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }} disabled={loading}>
              {loading ? "Đang xử lý..." : "Đặt lại mật khẩu"}
            </button>
          </form>
        )}

        <p className="helper-text">
          <Link className="link" to="/forgot-password">← Quay lại</Link>
        </p>
      </div>
    </div>
  );
}

