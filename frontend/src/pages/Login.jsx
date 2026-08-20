import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.message;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/books");
    } catch (err) {
      setError(err.response?.data?.message || "Email hoặc mật khẩu không đúng");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-logo">T</div>
        <p className="auth-eyebrow">Hệ thống thư viện</p>
        <h1 className="auth-title">Đăng nhập</h1>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus placeholder="example@email.com" />
          </div>
          <div className="field">
            <label>Mật khẩu</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
          </div>
          <div style={{ textAlign: "right", marginTop: -8, marginBottom: 16 }}>
            <Link className="link" to="/forgot-password" style={{ fontSize: 13 }}>Quên mật khẩu?</Link>
          </div>
          {successMessage && <div className="alert alert-success" style={{ marginBottom: 16 }}>{successMessage}</div>}
          {error && <div className="alert alert-error">{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }}>Đăng nhập</button>
        </form>
        <p className="helper-text">Chưa có tài khoản? <Link className="link" to="/register">Đăng ký</Link></p>
      </div>
    </div>
  );
}

