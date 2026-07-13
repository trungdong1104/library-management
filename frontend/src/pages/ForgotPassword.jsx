import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState("email"); // "email" | "done"
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setStep("done");
    } catch (err) {
      setError(err.response?.data?.message || "Có lỗi xảy ra, thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-logo">T</div>
        <p className="auth-eyebrow">Hệ thống thư viện</p>
        <h1 className="auth-title">Quên mật khẩu</h1>

        {step === "email" ? (
          <>
            <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
              Nhập email tài khoản của bạn. Chúng tôi sẽ gửi mã xác nhận 6 số đến email đó.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                  placeholder="example@email.com"
                />
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }} disabled={loading}>
                {loading ? "Đang gửi..." : "Gửi mã xác nhận"}
              </button>
            </form>
          </>
        ) : (
          <>
            <div style={{
              background: "var(--sage-light)",
              border: "1.5px solid #b8d9c2",
              borderRadius: 8,
              padding: "20px 24px",
              marginBottom: 24,
              textAlign: "center",
            }}>
              <p style={{ fontSize: 32, marginBottom: 8 }}>📧</p>
              <p style={{ fontWeight: 700, color: "var(--sage)", fontSize: 16, marginBottom: 6 }}>
                Email đã được gửi!
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>
                Mã xác nhận đã được gửi đến<br />
                <strong style={{ color: "var(--text)" }}>{email}</strong>
              </p>
            </div>

            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
              Kiểm tra hộp thư (kể cả thư mục Spam) và nhập mã 6 số vào trang đặt lại mật khẩu.
            </p>

            <Link to={`/reset-password?email=${encodeURIComponent(email)}`}>
              <button className="btn btn-primary">Nhập mã xác nhận →</button>
            </Link>
          </>
        )}

        <p className="helper-text">
          <Link className="link" to="/login">← Quay lại đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}

