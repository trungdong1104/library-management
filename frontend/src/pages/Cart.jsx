import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import cartService from "../services/cartService";
import { getCoverUrl } from "../utils/imageHelper";

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [showQRModal, setShowQRModal] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const data = await cartService.getCart();
      setCart(data);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Lỗi tải giỏ hàng." });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (bookId) => {
    try {
      const data = await cartService.removeFromCart(bookId);
      setCart(data);
    } catch (err) {
      setMessage({ type: "error", text: "Không thể xóa sách khỏi giỏ hàng." });
    }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (deliveryMethod === "delivery" && (!deliveryAddress || !deliveryPhone)) {
      setMessage({ type: "error", text: "Vui lòng nhập địa chỉ và số điện thoại giao hàng." });
      return;
    }

    const borrowCount = cart?.items?.filter(item => item.action === 'borrow').length || 0;
    const buyCount = cart?.items?.filter(item => item.action === 'buy').length || 0;

    if (borrowCount > 0 && buyCount > 0) {
      setMessage({ type: "error", text: "Bạn không thể mua và mượn cùng 1 lúc" });
      return;
    }
    
    // Nếu chọn bank hoặc momo thì mở modal QR trước thay vì gọi API ngay
    if ((paymentMethod === 'bank' || paymentMethod === 'momo') && !showQRModal) {
      setShowQRModal(true);
      return;
    }

    await processCheckout(borrowCount, buyCount);
  };

  const processCheckout = async (borrowCount, buyCount) => {
    try {
      const response = await cartService.checkoutCart({
        deliveryMethod,
        deliveryAddress,
        deliveryPhone,
        paymentMethod
      });
      
      setMessage({ type: "success", text: response?.message || "Thanh toán thành công!" });
      setCart(null);
      setShowQRModal(false);
      setTimeout(() => {
        if (buyCount > 0) {
          navigate("/orders");
        } else {
          navigate("/borrows");
        }
      }, 2000);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi thanh toán." });
    }
  };

  const borrowItems = cart?.items?.filter(item => item.action === 'borrow') || [];
  const buyItems = cart?.items?.filter(item => item.action === 'buy') || [];
  const totalBuyPrice = buyItems.reduce((total, item) => total + ((item.bookId.price || 0) * item.quantity), 0);

  if (loading) return <div>Đang tải giỏ hàng...</div>;

  return (
    <>
      <div className="section-header">
        <h2 className="section-title">Giỏ Sách Của Bạn 🛒</h2>
      </div>

      {message && (
        <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>
          {message.text}
        </div>
      )}

      {(!cart || !cart.items || cart.items.length === 0) && !message?.text.includes("thành công") ? (
        <div className="empty-state">
          <div className="empty-state-icon">🛒</div>
          <p className="empty-state-title">Giỏ hàng trống</p>
          <p>Hãy dạo quanh thư viện và thêm vài cuốn sách nhé!</p>
          <Link to="/books" className="btn btn-primary" style={{ marginTop: 16 }}>Đến Thư Viện</Link>
        </div>
      ) : (cart && cart.items.length > 0 &&
        <div style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
          {/* Cột danh sách sách */}
          <div style={{ flex: 2, display: "flex", flexDirection: "column", gap: 16 }}>
            {cart.items.map((item) => (
              <div key={item.bookId._id} style={{ background: "var(--bg-card)", padding: 16, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", display: "flex", gap: 16 }}>
                <div style={{ width: 70, height: 100, borderRadius: "var(--radius-sm)", overflow: "hidden", background: "var(--bg-hover)", flexShrink: 0 }}>
                  {item.bookId.coverImage ? (
                    <img src={getCoverUrl(item.bookId.coverImage)} alt={item.bookId.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>Sách</div>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
                    {item.bookId.title}
                    <span className="badge" style={{ marginLeft: 8, fontSize: 11, padding: "2px 6px", background: item.action === 'buy' ? "var(--warning-light)" : "var(--primary-light)", color: item.action === 'buy' ? "var(--warning)" : "var(--primary)" }}>
                      {item.action === 'buy' ? 'Mua' : 'Mượn'}
                    </span>
                  </h4>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>Tác giả: {item.bookId.author}</p>
                  <p style={{ fontSize: 13, color: "var(--text-main)" }}>
                    Số lượng: {item.quantity}
                    {item.action === 'buy' && ` - Đơn giá: ${(item.bookId.price || 0).toLocaleString("vi-VN")}đ`}
                  </p>
                </div>
                <div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleRemove(item.bookId._id)}>Xóa</button>
                </div>
              </div>
            ))}
          </div>

          {/* Cột form thông tin mượn */}
          <div style={{ flex: 1, background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)" }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Thông tin thanh toán</h3>
            <form onSubmit={handleConfirm} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="field">
                <label>Hình thức nhận sách</label>
                <select value={deliveryMethod} onChange={(e) => setDeliveryMethod(e.target.value)}>
                  <option value="pickup">Đến lấy trực tiếp tại Thư viện</option>
                  <option value="delivery">Giao tận nhà</option>
                </select>
              </div>

              {deliveryMethod === "delivery" && (
                <>
                  <div className="field">
                    <label>Địa chỉ nhận sách *</label>
                    <input 
                      type="text" 
                      placeholder="Số nhà, đường, phường, quận..." 
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Số điện thoại *</label>
                    <input 
                      type="text" 
                      placeholder="Ví dụ: 0912345678" 
                      value={deliveryPhone}
                      onChange={(e) => setDeliveryPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Phương thức thanh toán phí giao hàng</label>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                      <option value="cod">Thanh toán khi nhận sách (COD)</option>
                      <option value="bank">Chuyển khoản Ngân hàng</option>
                      <option value="momo">Ví MoMo</option>
                    </select>
                  </div>
                  <div style={{ padding: 12, background: "var(--bg-body)", borderRadius: "var(--radius-sm)" }}>
                    <p style={{ fontSize: 14, fontWeight: 500, margin: "0 0 8px 0", display: "flex", justifyContent: "space-between" }}>
                      <span>Phí giao hàng:</span> 
                      <span style={{ color: "var(--warning)" }}>30.000đ</span>
                    </p>
                    {buyItems.length > 0 && (
                      <p style={{ fontSize: 14, fontWeight: 500, margin: "0 0 8px 0", display: "flex", justifyContent: "space-between" }}>
                        <span>Tiền sách:</span>
                        <span style={{ color: "var(--warning)" }}>{totalBuyPrice.toLocaleString("vi-VN")}đ</span>
                      </p>
                    )}
                    {buyItems.length > 0 && (
                      <p style={{ fontSize: 16, fontWeight: 700, margin: "8px 0 0 0", paddingTop: 8, borderTop: "1px dashed var(--border-light)", display: "flex", justifyContent: "space-between" }}>
                        <span>Tổng cộng:</span>
                        <span style={{ color: "var(--warning)" }}>{(totalBuyPrice + 30000).toLocaleString("vi-VN")}đ</span>
                      </p>
                    )}
                  </div>
                </>
              )}

              <button type="submit" className="btn btn-primary" style={{ marginTop: 8, padding: 12 }}>Thanh toán</button>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "var(--bg-card)", padding: 32, borderRadius: "var(--radius-lg)", maxWidth: 400, width: "100%", textAlign: "center" }}>
            <h3 style={{ marginBottom: 16 }}>Thanh toán qua {paymentMethod === 'momo' ? 'Ví MoMo' : 'Chuyển khoản'}</h3>
            
            <div style={{ background: "#fff", padding: 16, borderRadius: 8, display: "inline-block", marginBottom: 16 }}>
              {/* Đây là ảnh QR tĩnh, bạn có thể thay thế bằng link ảnh thực tế */}
              <img 
                src={paymentMethod === 'momo' ? "https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" : "https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg"} 
                alt="QR Code" 
                style={{ width: 200, height: 200 }} 
              />
            </div>
            
            <p style={{ marginBottom: 8 }}>Tổng tiền: <strong style={{ color: "var(--warning)" }}>{(totalBuyPrice + (deliveryMethod === 'delivery' ? 30000 : 0)).toLocaleString("vi-VN")}đ</strong></p>
            <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 24 }}>Vui lòng quét mã QR ở trên để thanh toán. Đơn hàng sẽ được Admin xử lý sau khi xác nhận tiền đã vào tài khoản.</p>
            
            <div style={{ display: "flex", gap: 16 }}>
              <button 
                className="btn" 
                style={{ flex: 1, background: "var(--bg-hover)" }} 
                onClick={() => setShowQRModal(false)}
              >
                Hủy bỏ
              </button>
              <button 
                className="btn btn-primary" 
                style={{ flex: 1 }} 
                onClick={() => processCheckout(buyItems.length > 0 ? 0 : 1, buyItems.length)}
              >
                Tôi đã chuyển khoản
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
