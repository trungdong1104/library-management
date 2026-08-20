import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/login", { state: { message: "Đăng ký thành công. Vui lòng đăng nhập!" } });
    } catch (err) {
      setError(err.response?.data?.message || "Đăng ký thất bại");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-logo">T</div>
        <p className="auth-eyebrow">Hệ thống thư viện</p>
        <h1 className="auth-title">Tạo tài khoản</h1>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Họ tên</label>
            <input name="name" value={form.name} onChange={handleChange} required autoFocus placeholder="Nguyễn Văn A" />
          </div>
          <div className="field">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="example@email.com" />
          </div>
          <div className="field">
            <label>Mật khẩu</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} required placeholder="Tối thiểu 6 ký tự" />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }}>Tạo tài khoản</button>
        </form>
        <p className="helper-text">Đã có tài khoản? <Link className="link" to="/login">Đăng nhập</Link></p>
      </div>
    </div>
  );
}

