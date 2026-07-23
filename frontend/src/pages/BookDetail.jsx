import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getCoverUrl } from "../utils/imageHelper";

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState(null);
  
  // Review form state
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState(null);

  // Modals state
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || "");
  const [deliveryPhone, setDeliveryPhone] = useState(user?.phone || "");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [buyQuantity, setBuyQuantity] = useState(1);

  const fetchData = async () => {
    try {
      const [bookRes, reviewsRes] = await Promise.all([
        api.get(`/books/${id}`),
        api.get(`/books/${id}/reviews`)
      ]);
      setBook(bookRes.data);
      setReviews(reviewsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const submitBorrow = async (e) => {
    e.preventDefault();
    setMessage(null);
    if (deliveryMethod === "delivery") {
      if (!deliveryAddress) return setMessage({ type: "error", text: "Vui lòng nhập địa chỉ giao hàng." });
      if (!deliveryPhone) return setMessage({ type: "error", text: "Vui lòng nhập số điện thoại giao hàng." });
    }
    try {
      await api.post("/borrows", { bookId: id, deliveryMethod, deliveryAddress, deliveryPhone, paymentMethod });
      setMessage({ type: "success", text: "Mượn sách thành công! Bạn có thể theo dõi tiến độ giao hàng ở mục Sách đã mượn." });
      setShowBorrowModal(false);
      fetchData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Mượn sách thất bại." });
    }
  };

  const submitBuy = async (e) => {
    e.preventDefault();
    setMessage(null);
    if (!deliveryAddress) {
      return setMessage({ type: "error", text: "Vui lòng nhập địa chỉ giao hàng." });
    }
    if (!deliveryPhone) {
      return setMessage({ type: "error", text: "Vui lòng nhập số điện thoại giao hàng." });
    }
    try {
      await api.post("/orders", { bookId: id, quantity: buyQuantity, deliveryAddress, deliveryPhone });
      setMessage({ type: "success", text: "Đặt mua thành công! Bạn có thể theo dõi trong mục Đơn hàng." });
      setShowBuyModal(false);
      fetchData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Mua sách thất bại." });
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("Bạn cần đăng nhập để đánh giá!");
      navigate("/login");
      return;
    }
    setReviewMessage(null);
    if (rating === 0) {
      setReviewMessage({ type: "error", text: "Vui lòng chọn số sao." });
      return;
    }
    try {
      await api.post(`/books/${id}/reviews`, { rating, comment });
      setReviewMessage({ type: "success", text: "Cảm ơn bạn đã đánh giá!" });
      setRating(0);
      setComment("");
      fetchData();
    } catch (err) {
      setReviewMessage({ type: "error", text: err.response?.data?.message || "Không thể gửi đánh giá." });
    }
  };

  const handleReserve = async () => {
    if (!user) {
      alert("Bạn cần đăng nhập để đặt gạch!");
      navigate("/login");
      return;
    }
    setMessage(null);
    try {
      await api.post("/reservations", { bookId: id });
      setMessage({ type: "success", text: "Đặt gạch thành công! Bạn sẽ nhận được thông báo khi sách có sẵn." });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Không thể đặt sách lúc này." });
    }
  };

  if (!book) return <div style={{ padding: 40, textAlign: "center" }}>Đang tải...</div>;

  const canManage = user?.role === "admin" || user?.role === "librarian";
  const available = book.availableCopies > 0;

  return (
    <>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate("/books")} style={{ marginBottom: 24 }}>
        ← Quay lại danh mục
      </button>

      <div style={{ background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", padding: 32, marginBottom: 32, display: "flex", gap: 32, boxShadow: "var(--shadow-sm)" }}>
        {/* Bìa sách */}
        <div style={{
          width: 200, height: 280, flexShrink: 0, borderRadius: "var(--radius-md)", overflow: "hidden",
          boxShadow: "var(--shadow-md)", background: "var(--bg-hover)", display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {book.coverImage ? (
            <img src={getCoverUrl(book.coverImage)} alt={book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span style={{ fontFamily: "var(--font-display)", color: "var(--text-muted)", fontSize: 60, opacity: 0.3 }}>T</span>
          )}
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              {book.category && <span className="badge badge-low" style={{ background: "var(--primary-light)", color: "var(--primary)", marginBottom: 12 }}>{book.category}</span>}
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, color: "var(--text-main)", marginBottom: 8, lineHeight: 1.2 }}>{book.title}</h1>
              <p style={{ fontSize: 16, color: "var(--text-muted)", marginBottom: 16 }}>
                bởi <strong style={{ color: "var(--text-main)" }}>{book.author}</strong>
              </p>
            </div>
            {book.reviewCount > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 4, background: "var(--warning-light)", padding: "6px 12px", borderRadius: "var(--radius-full)" }}>
                <span style={{ color: "var(--warning)", fontSize: 18 }}>⭐</span>
                <span style={{ fontWeight: 600, color: "var(--warning)" }}>{book.averageRating.toFixed(1)}</span>
                <span style={{ color: "var(--text-muted)", fontSize: 12, marginLeft: 4 }}>({book.reviewCount} đánh giá)</span>
              </div>
            )}
          </div>

          <p style={{ fontSize: 15, color: "var(--text-main)", lineHeight: 1.6, marginBottom: 24, flex: 1 }}>
            {book.description || "Cuốn sách này hiện chưa có bài giới thiệu."}
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: 16, paddingTop: 24, borderTop: "1px solid var(--border-light)" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 4 }}>Tình trạng</span>
              <span className={`badge ${available ? "badge-ok" : "badge-none"}`} style={{ padding: "6px 12px", fontSize: 14 }}>
                {available ? `Còn ${book.availableCopies} cuốn` : "Đã hết sách"}
              </span>
            </div>
            
            <div style={{ flex: 1 }}></div>

            {!canManage && available && (
              <div style={{ display: "flex", gap: 12 }}>
                <button className="btn btn-primary" onClick={() => {
                  if (!user) { alert("Bạn cần đăng nhập để mượn sách!"); navigate("/login"); return; }
                  setShowBorrowModal(true)
                }} style={{ padding: "12px 24px" }}>
                  Mượn sách
                </button>
                {book.price > 0 && (
                  <button className="btn btn-warning" onClick={() => {
                    if (!user) { alert("Bạn cần đăng nhập để mua sách!"); navigate("/login"); return; }
                    setShowBuyModal(true)
                  }} style={{ padding: "12px 24px", background: "var(--warning)", color: "#fff", border: "none" }}>
                    Mua ({book.price.toLocaleString("vi-VN")}đ)
                  </button>
                )}
              </div>
            )}
            {!canManage && !available && (
              <button className="btn btn-ghost" onClick={handleReserve} style={{ padding: "12px 24px", border: "1px solid var(--border-light)" }}>
                Đặt gạch chờ sách (Reserve)
              </button>
            )}
            {canManage && (
              <button className="btn btn-ghost" onClick={() => navigate(`/books/edit/${id}`)}>Chỉnh sửa thông tin</button>
            )}
          </div>
        </div>
      </div>

      {message && <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>{message.text}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 32 }}>
        {/* Thông tin chi tiết */}
        <div style={{ background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", padding: 24, height: "fit-content" }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, marginBottom: 20 }}>Thông tin chi tiết</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { label: "Nhà xuất bản", value: book.publisher || "—" },
              { label: "Năm xuất bản", value: book.publishedYear || "—" },
              { label: "Mã ISBN", value: book.isbn || "—" },
              { label: "Tổng số bản", value: `${book.totalCopies} bản` },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px solid var(--border-light)" }}>
                <span style={{ color: "var(--text-muted)", fontSize: 14 }}>{item.label}</span>
                <span style={{ fontWeight: 500, fontSize: 14 }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Khu vực Đánh giá & Bình luận */}
        <div style={{ background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", padding: 24 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, marginBottom: 20 }}>Đánh giá & Bình luận</h3>
          
          {/* Form đánh giá */}
          <div style={{ background: "var(--bg-hover)", padding: 20, borderRadius: "var(--radius-md)", marginBottom: 32 }}>
            <h4 style={{ fontSize: 15, marginBottom: 12 }}>Bạn nghĩ sao về cuốn sách này?</h4>
            <form onSubmit={submitReview}>
              <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: (hoverRating || rating) >= star ? "var(--warning)" : "var(--border-light)", transition: "color 0.2s" }}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Chia sẻ cảm nhận của bạn..."
                required
                style={{ width: "100%", padding: 12, border: "1px solid var(--border-light)", borderRadius: "var(--radius-sm)", outline: "none", fontSize: 14, fontFamily: "var(--font-body)", minHeight: 80, marginBottom: 12, resize: "vertical" }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Đánh giá sẽ được hiển thị công khai.</span>
                <button type="submit" className="btn btn-primary btn-sm">Gửi đánh giá</button>
              </div>
              {reviewMessage && <div style={{ marginTop: 12, fontSize: 14, color: reviewMessage.type === "error" ? "var(--danger)" : "var(--success)" }}>{reviewMessage.text}</div>}
            </form>
          </div>

          {/* Danh sách bình luận */}
          <div>
            {reviews.length === 0 ? (
              <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "20px 0" }}>Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {reviews.map((rev) => (
                  <div key={rev._id} style={{ paddingBottom: 20, borderBottom: "1px solid var(--border-light)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--primary-light)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 14 }}>
                          {rev.userId?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: 14, color: "var(--text-main)" }}>{rev.userId?.name}</p>
                          <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(rev.createdAt).toLocaleDateString("vi-VN")}</p>
                        </div>
                      </div>
                      <div style={{ color: "var(--warning)", fontSize: 14 }}>
                        {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
                      </div>
                    </div>
                    <p style={{ fontSize: 14, color: "var(--text-main)", lineHeight: 1.5, marginLeft: 44 }}>
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Borrow Modal */}
      {showBorrowModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Xác nhận mượn sách</h3>
            <p style={{ marginBottom: 20 }}>Sách: <strong>{book.title}</strong></p>
            <form onSubmit={submitBorrow}>
              <div className="field">
                <label>Hình thức nhận sách</label>
                <select value={deliveryMethod} onChange={(e) => setDeliveryMethod(e.target.value)}>
                  <option value="pickup">Đến thư viện lấy</option>
                  <option value="delivery">Giao tận nhà</option>
                </select>
              </div>
              {deliveryMethod === "delivery" && (
                <>
                  <div className="field">
                    <label>Số điện thoại người nhận</label>
                    <input type="text" value={deliveryPhone} onChange={(e) => setDeliveryPhone(e.target.value)} required placeholder="Nhập số điện thoại..." />
                  </div>
                  <div className="field">
                    <label>Địa chỉ giao hàng</label>
                    <textarea rows={2} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} required placeholder="Số nhà, đường, phường, quận..." />
                  </div>
                  
                  <div className="field">
                    <label>Phương thức thanh toán</label>
                    <div style={{ display: "flex", gap: 12 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                        <input type="radio" name="payment" value="cod" checked={paymentMethod === "cod"} onChange={(e) => setPaymentMethod(e.target.value)} />
                        Tiền mặt (COD)
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                        <input type="radio" name="payment" value="momo" checked={paymentMethod === "momo"} onChange={(e) => setPaymentMethod(e.target.value)} />
                        Ví Momo
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                        <input type="radio" name="payment" value="bank" checked={paymentMethod === "bank"} onChange={(e) => setPaymentMethod(e.target.value)} />
                        Chuyển khoản
                      </label>
                    </div>
                  </div>

                  <div style={{ background: "var(--bg-hover)", padding: 16, borderRadius: "var(--radius-md)", marginBottom: 20 }}>
                    <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Hóa đơn thanh toán</h4>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}>
                      <span style={{ color: "var(--text-muted)" }}>Phí mượn sách</span>
                      <span>0đ</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 14, borderBottom: "1px dashed var(--border-light)", paddingBottom: 12 }}>
                      <span style={{ color: "var(--text-muted)" }}>Phí giao hàng</span>
                      <span>30.000đ</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 16 }}>
                      <span>Tổng cộng</span>
                      <span style={{ color: "var(--warning)" }}>30.000đ</span>
                    </div>
                  </div>
                </>
              )}
              <div style={{ display: "flex", gap: 12, marginTop: 12, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowBorrowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">{deliveryMethod === "delivery" ? "Thanh toán & Mượn sách" : "Xác nhận mượn"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Buy Modal */}
      {showBuyModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", width: "100%", maxWidth: 500 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Đặt mua sách</h3>
            <p style={{ marginBottom: 20 }}>Sách: <strong>{book.title}</strong></p>
            <form onSubmit={submitBuy}>
              <div className="field">
                <label>Số lượng</label>
                <input type="number" min={1} max={book.availableCopies} value={buyQuantity} onChange={(e) => setBuyQuantity(parseInt(e.target.value))} required />
              </div>
              <div className="field">
                <label>Số điện thoại người nhận</label>
                <input type="text" value={deliveryPhone} onChange={(e) => setDeliveryPhone(e.target.value)} required placeholder="Nhập số điện thoại..." />
              </div>
              <div className="field">
                <label>Địa chỉ giao hàng (Thanh toán khi nhận hàng)</label>
                <textarea rows={3} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} required placeholder="Số nhà, đường, phường, quận..." />
              </div>
              <div style={{ padding: "16px", background: "var(--bg-body)", borderRadius: "var(--radius-md)", marginBottom: 24, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 600 }}>Tổng tiền thanh toán:</span>
                <span style={{ fontWeight: 700, color: "var(--warning)", fontSize: 18 }}>{(book.price * buyQuantity).toLocaleString("vi-VN")}đ</span>
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowBuyModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-warning" style={{ background: "var(--warning)", color: "#fff", border: "none" }}>Đặt hàng</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
