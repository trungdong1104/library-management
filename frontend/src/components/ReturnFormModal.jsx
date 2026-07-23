import { useState } from "react";
import returnService from "../services/returnService";

export default function ReturnFormModal({ borrow, onClose, onSuccess }) {
  const [address, setAddress] = useState(borrow?.deliveryAddress || "");
  const [phone, setPhone] = useState(borrow?.deliveryPhone || "");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address || !phone) {
      setError("Vui lòng điền đủ địa chỉ và số điện thoại.");
      return;
    }
    
    try {
      setLoading(true);
      await returnService.createReturnRequest({
        borrowId: borrow._id,
        address,
        phone,
        paymentMethod
      });
      onSuccess("Đã gửi yêu cầu trả sách thành công! Shipper sẽ sớm liên hệ với bạn.");
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi khi gửi yêu cầu trả sách.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
      animation: "fadeIn 0.2s ease-out"
    }}>
      <div style={{
        background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500,
        boxShadow: "var(--shadow-xl)"
      }}>
        <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Gửi yêu cầu Trả sách 📦</h3>
        
        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

        <div style={{ background: "var(--bg-hover)", padding: 16, borderRadius: "var(--radius-md)", marginBottom: 20 }}>
          <div style={{ marginBottom: 8, fontSize: 14 }}>
            <span style={{ color: "var(--text-muted)" }}>Sách trả về: </span>
            <span style={{ fontWeight: 600 }}>
              {borrow.books?.map(b => b.bookId?.title).join(", ")}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="field">
            <label>Địa chỉ lấy sách *</label>
            <input 
              type="text" 
              value={address} 
              onChange={(e) => setAddress(e.target.value)} 
              placeholder="Nhập địa chỉ của bạn" 
              required
            />
          </div>

          <div className="field">
            <label>Số điện thoại liên hệ *</label>
            <input 
              type="text" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              placeholder="Ví dụ: 0912345678" 
              required
            />
          </div>

          <div className="field">
            <label>Phương thức thanh toán (Phí thu hồi 30.000đ)</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="cash">Thanh toán bằng Tiền mặt (đưa Shipper)</option>
              <option value="bank">Chuyển khoản</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 16 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>Hủy</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Đang gửi..." : "Xác nhận gửi yêu cầu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
