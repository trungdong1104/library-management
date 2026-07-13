import { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || "", phone: user.phone || "", address: user.address || "" });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await api.put("/members/profile", form);
      setMessage({ type: "success", text: "Cập nhật hồ sơ thành công!" });
      // Update local storage user data
      const token = localStorage.getItem("token");
      login(res.data, token); 
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Cập nhật thất bại." });
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Hồ sơ của tôi</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
            Cập nhật thông tin cá nhân để sử dụng tính năng Giao sách tận nhà
          </p>
        </div>
      </div>

      <div className="form-card" style={{ maxWidth: 500 }}>
        <form onSubmit={handleSubmit}>
          <div className="field field-full">
            <label>Họ và tên *</label>
            <input name="name" value={form.name} onChange={handleChange} required />
          </div>
          
          <div className="field field-full">
            <label>Số điện thoại *</label>
            <input 
              name="phone" 
              value={form.phone} 
              onChange={handleChange} 
              required 
              placeholder="Nhập số điện thoại liên hệ"
            />
          </div>
          
          <div className="field field-full">
            <label>Địa chỉ nhận sách *</label>
            <textarea 
              name="address" 
              value={form.address} 
              onChange={handleChange} 
              required 
              rows={3}
              placeholder="Nhập địa chỉ nhà cụ thể (Số nhà, đường, phường, quận...)"
            />
          </div>

          {message && (
            <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`}>
              {message.text}
            </div>
          )}

          <div style={{ marginTop: 24, display: "flex", gap: 12 }}>
            <button type="submit" className="btn btn-primary">Lưu thay đổi</button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate("/")}>Quay lại</button>
          </div>
        </form>
      </div>
    </div>
  );
}
