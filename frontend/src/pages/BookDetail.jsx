import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getCoverUrl } from "../utils/imageHelper";
import cartService from "../services/cartService";
import "./BookDetail.css";

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  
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
  
  // Guest checkout state
  const [showGuestBuyModal, setShowGuestBuyModal] = useState(false);
  const [showGuestQRModal, setShowGuestQRModal] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");

  const fetchData = async () => {
    try {
      const [bookRes, reviewsRes] = await Promise.all([
        api.get(`/books/${id}`),
        api.get(`/books/${id}/reviews`)
      ]);
      setBook(bookRes.data);
      setSelectedImage(bookRes.data.coverImage);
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
    try {
      await cartService.addToCart(id, buyQuantity, 'buy');
      setMessage({ type: "success", text: "Đã thêm sách vào giỏ (Mua)! Bạn có thể kiểm tra Giỏ sách." });
      setShowBuyModal(false);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Không thể thêm vào giỏ." });
    }
  };

  const submitGuestBuy = async (e) => {
    e.preventDefault();
    setMessage(null);

    if ((paymentMethod === 'bank' || paymentMethod === 'momo') && !showGuestQRModal) {
      setShowGuestQRModal(true);
      return;
    }

    await processGuestCheckout();
  };

  const processGuestCheckout = async () => {
    try {
      await api.post("/orders/guest", {
        items: [{ bookId: id, quantity: buyQuantity }],
        guestName,
        guestEmail,
        deliveryAddress,
        deliveryPhone,
        paymentMethod
      });
      setMessage({ type: "success", text: "Đặt mua sách thành công! Chúng tôi sẽ liên hệ sớm nhất." });
      setShowGuestBuyModal(false);
      setShowGuestQRModal(false);
      setGuestName("");
      setGuestEmail("");
      setDeliveryAddress("");
      setDeliveryPhone("");
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Lỗi đặt hàng." });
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

  const handleAddToCart = async () => {
    if (!user) {
      alert("Bạn cần đăng nhập để thêm vào giỏ!");
      navigate("/login");
      return;
    }
    try {
      const action = book.price > 0 ? 'buy' : 'borrow';
      await cartService.addToCart(id, buyQuantity, action);
      setMessage({ type: "success", text: "Đã thêm sách vào giỏ!" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Không thể thêm vào giỏ." });
    }
  };

  const handleBorrowAddToCart = async () => {
    if (!user) {
      alert("Bạn cần đăng nhập để thêm vào giỏ!");
      navigate("/login");
      return;
    }
    try {
      await cartService.addToCart(id, buyQuantity, 'borrow');
      setMessage({ type: "success", text: "Đã thêm sách vào giỏ (Mượn)!" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Không thể thêm vào giỏ." });
    }
  };

  if (!book) return <div style={{ padding: 40, textAlign: "center" }}>Đang tải...</div>;

  const canManage = user?.role === "admin" || user?.role === "librarian";
  const available = book.availableCopies > 0;

  return (
    <div className="book-detail-page">
      <div className="breadcrumb">
        <span onClick={() => navigate("/books")} style={{cursor: 'pointer'}}>Sách tiếng việt</span> &gt;
        <span>{book.category || "Văn học"}</span> &gt;
        <span style={{fontWeight: 500}}>{book.title}</span>
      </div>

      <div className="book-detail-container">
        {/* Cột trái */}
        <div className="bd-left-col">
          <div className="bd-image-wrapper">
            {selectedImage ? (
              <img src={getCoverUrl(selectedImage)} alt={book.title} className="bd-main-image" />
            ) : (
              <span style={{ fontFamily: "var(--font-display)", color: "var(--text-muted)", fontSize: 60, opacity: 0.3 }}>T</span>
            )}
          </div>
          
          {(book.additionalImages?.length > 0 || book.coverImage) && (
            <div className="bd-thumbnails">
              {book.coverImage && (
                <div 
                  className={`bd-thumb ${selectedImage === book.coverImage ? 'active' : ''}`}
                  onClick={() => setSelectedImage(book.coverImage)}
                >
                  <img src={getCoverUrl(book.coverImage)} alt="cover" />
                </div>
              )}
              {book.additionalImages?.slice(0, 4).map((img, idx) => (
                <div 
                  key={idx}
                  className={`bd-thumb ${selectedImage === img ? 'active' : ''}`}
                  onClick={() => setSelectedImage(img)}
                >
                  <img src={getCoverUrl(img)} alt={`thumb-${idx}`} />
                  {idx === 3 && book.additionalImages.length > 4 && (
                    <div className="bd-thumb-overlay">+{book.additionalImages.length - 4}</div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="bd-actions" style={{ flexDirection: "column" }}>
            {!canManage && (
              <>
                <div style={{ display: "flex", gap: 16 }}>
                  <button className="bd-btn-cart" onClick={handleAddToCart} style={{ flex: 1 }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1"></circle>
                      <circle cx="20" cy="21" r="1"></circle>
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                    Thêm vào giỏ hàng
                  </button>
                </div>
                <div style={{ display: "flex", gap: 16 }}>
                  {book.price > 0 && available && (
                    <button className="bd-btn-buy" style={{ flex: 1 }} onClick={() => {
                      if (!user) { 
                        setShowGuestBuyModal(true); 
                        return; 
                      }
                      setShowBuyModal(true);
                    }}>Mua Sách</button>
                  )}
                  {available && (
                    <button className="bd-btn-buy" style={{ flex: 1, background: "#2b78e4", borderColor: "#2b78e4" }} onClick={handleBorrowAddToCart}>Mượn Sách</button>
                  )}
                  {!available && (
                    <button className="bd-btn-buy" style={{ flex: 1 }} onClick={handleReserve}>Đặt Trước</button>
                  )}
                </div>
              </>
            )}
            {canManage && (
              <button className="bd-btn-cart" onClick={() => navigate(`/books/edit/${id}`)} style={{width: '100%'}}>
                Chỉnh sửa sách
              </button>
            )}
          </div>

          {/* Thông tin chi tiết */}
          <div style={{ background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", padding: 24, height: "fit-content" }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, marginBottom: 20 }}>Thông tin chi tiết</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { label: "Nhà xuất bản", value: book.publisher || "—" },
                { label: "Năm xuất bản", value: book.publishedYear || "—" },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px solid var(--border-light)" }}>
                  <span style={{ color: "var(--text-muted)", fontSize: 14 }}>{item.label}</span>
                  <span style={{ fontWeight: 500, fontSize: 14 }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cột phải */}
        <div className="bd-right-col">
          <div className="bd-card">
            <h1 className="bd-title">{book.title}</h1>
            <div className="bd-meta-grid">
              <div className="bd-meta-item">Nhà cung cấp: <a href="#">Fahasa (Mẫu)</a></div>
              <div className="bd-meta-item">Tác giả: <span>{book.author}</span></div>
              <div className="bd-meta-item">Nhà xuất bản: <span>{book.publisher || "Đang cập nhật"}</span></div>
              <div className="bd-meta-item">Hình thức bìa: <span>Bìa Mềm</span></div>
            </div>

            <div className="bd-rating-row">
              <div className="bd-stars">
                {'★'.repeat(Math.round(book.averageRating || 0))}{'☆'.repeat(5 - Math.round(book.averageRating || 0))}
              </div>
              <div className="bd-rating-text">({book.reviewCount} đánh giá)</div>
            </div>

            <div className="bd-price-row">
              <div className="bd-price">
                {book.isFlashSale ? 
                  (book.price * (1 - book.discountPercent / 100)).toLocaleString("vi-VN") : 
                  (book.price || 0).toLocaleString("vi-VN")} đ
              </div>
              {book.isFlashSale && (
                <div style={{textDecoration: 'line-through', color: '#888', fontSize: 16}}>
                  {book.price.toLocaleString("vi-VN")} đ
                </div>
              )}
            </div>
            {book.isFlashSale && <div className="bd-promo-text">Khuyến mãi Flash Sale giảm {book.discountPercent}%</div>}

            {book.restockDate && (
              <div className="bd-stock-alert">
                Ngày có hàng tại kho: {new Date(book.restockDate).toLocaleDateString('vi-VN')}
              </div>
            )}
          </div>



          <div className="bd-card">
            <div className="bd-qty-row">
              Số lượng:
              <div className="bd-qty-control">
                <button className="bd-qty-btn" onClick={() => setBuyQuantity(Math.max(1, buyQuantity - 1))}>-</button>
                <input className="bd-qty-input" value={buyQuantity} onChange={(e) => setBuyQuantity(Math.max(1, Number(e.target.value) || 1))} />
                <button className="bd-qty-btn" onClick={() => setBuyQuantity(buyQuantity + 1)}>+</button>
              </div>
            </div>
          </div>
          
          {/* Mô tả sách */}
          {book.description && (
            <div style={{ background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", padding: 24, marginBottom: 24 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, marginBottom: 16 }}>Giới thiệu sách</h3>
              <p style={{ fontSize: 14, color: "var(--text-main)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                {book.description}
              </p>
            </div>
          )}
          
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
      </div>

      {message && <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 24 }}>{message.text}</div>}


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
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Thêm vào giỏ (Mua)</h3>
            <p style={{ marginBottom: 20 }}>Sách: <strong>{book.title}</strong></p>
            <form onSubmit={submitBuy}>
              <div className="field">
                <label>Số lượng muốn mua</label>
                <input type="number" min={1} max={book.availableCopies} value={buyQuantity} onChange={(e) => setBuyQuantity(parseInt(e.target.value))} required />
              </div>
              <div style={{ padding: "16px", background: "var(--bg-body)", borderRadius: "var(--radius-md)", marginBottom: 24, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 600 }}>Tạm tính:</span>
                <span style={{ fontWeight: 700, color: "var(--warning)", fontSize: 18 }}>{(book.price * buyQuantity).toLocaleString("vi-VN")}đ</span>
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowBuyModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-warning" style={{ background: "var(--warning)", color: "#fff", border: "none" }}>Thêm vào giỏ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Guest Buy Modal */}
      {showGuestBuyModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "var(--bg-card)", padding: 32, borderRadius: "var(--radius-xl)", width: "100%", maxWidth: 600, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 48px rgba(0,0,0,0.15)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, borderBottom: "1px solid var(--border-light)", paddingBottom: 16 }}>
              <h3 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Thanh Toán Nhanh</h3>
              <button onClick={() => setShowGuestBuyModal(false)} style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: "var(--text-muted)" }}>&times;</button>
            </div>
            
            <div style={{ display: "flex", gap: 16, marginBottom: 24, background: "var(--bg-body)", padding: 16, borderRadius: "var(--radius-lg)" }}>
              <div style={{ width: 60, height: 80, flexShrink: 0, borderRadius: 8, overflow: "hidden", background: "var(--bg-hover)" }}>
                {book.coverImage ? <img src={getCoverUrl(book.coverImage)} alt="cover" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div />}
              </div>
              <div>
                <h4 style={{ margin: "0 0 8px 0", fontSize: 16 }}>{book.title}</h4>
                <div style={{ color: "var(--warning)", fontWeight: 700 }}>{(book.price || 0).toLocaleString("vi-VN")} đ</div>
              </div>
            </div>

            <form onSubmit={submitGuestBuy}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-main)" }}>Họ và Tên *</label>
                  <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} required placeholder="Nguyễn Văn A" style={{ padding: "12px", borderRadius: 8, border: "1px solid var(--border-light)", width: "100%", outline: "none" }} />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-main)" }}>Số điện thoại *</label>
                  <input type="tel" value={deliveryPhone} onChange={(e) => setDeliveryPhone(e.target.value)} required placeholder="09xxxx..." style={{ padding: "12px", borderRadius: 8, border: "1px solid var(--border-light)", width: "100%", outline: "none" }} />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-main)" }}>Email *</label>
                  <input type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} required placeholder="email@example.com" style={{ padding: "12px", borderRadius: 8, border: "1px solid var(--border-light)", width: "100%", outline: "none" }} />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-main)" }}>Số lượng *</label>
                  <input type="number" min={1} max={book.availableCopies} value={buyQuantity} onChange={(e) => setBuyQuantity(parseInt(e.target.value))} required style={{ padding: "12px", borderRadius: 8, border: "1px solid var(--border-light)", width: "100%", outline: "none" }} />
                </div>
              </div>

              <div className="field" style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-main)" }}>Địa chỉ giao hàng *</label>
                <textarea rows={2} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} required placeholder="Số nhà, Tên đường, Phường/Xã, Quận/Huyện, Tỉnh/Thành phố..." style={{ padding: "12px", borderRadius: 8, border: "1px solid var(--border-light)", width: "100%", outline: "none", resize: "vertical", fontFamily: "inherit" }} />
              </div>

              <div className="field" style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-main)", marginBottom: 12, display: "block" }}>Phương thức thanh toán</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                  {[
                    { id: 'cod', label: 'Tiền mặt', sub: 'Thanh toán khi nhận' },
                    { id: 'momo', label: 'Ví MoMo', sub: 'Quét mã QR' },
                    { id: 'bank', label: 'Chuyển khoản', sub: 'Mã QR VietQR' }
                  ].map(method => (
                    <div 
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      style={{ 
                        border: `2px solid ${paymentMethod === method.id ? 'var(--primary)' : 'var(--border-light)'}`,
                        borderRadius: 12, padding: 12, cursor: "pointer", textAlign: "center",
                        background: paymentMethod === method.id ? 'var(--primary-light)' : 'transparent',
                        transition: "all 0.2s"
                      }}
                    >
                      <div style={{ fontWeight: 600, color: paymentMethod === method.id ? 'var(--primary)' : 'var(--text-main)' }}>{method.label}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{method.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: "var(--bg-body)", padding: 20, borderRadius: "var(--radius-lg)", marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 14 }}>
                  <span style={{ color: "var(--text-muted)" }}>Tiền sách ({buyQuantity} sản phẩm)</span>
                  <span style={{ fontWeight: 500 }}>{(book.price * buyQuantity).toLocaleString("vi-VN")} đ</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 14, borderBottom: "1px dashed var(--border-light)", paddingBottom: 16 }}>
                  <span style={{ color: "var(--text-muted)" }}>Phí vận chuyển</span>
                  <span style={{ fontWeight: 500 }}>30.000 đ</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 18 }}>
                  <span>Tổng cộng</span>
                  <span style={{ color: "var(--warning)" }}>{(book.price * buyQuantity + 30000).toLocaleString("vi-VN")} đ</span>
                </div>
              </div>
              
              <button type="submit" style={{ width: "100%", padding: 16, background: "var(--primary)", color: "#fff", border: "none", borderRadius: 12, fontSize: 16, fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 12px rgba(43,120,228,0.3)" }}>
                Hoàn tất đặt hàng
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Guest QR Code Modal */}
      {showGuestQRModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100 }}>
          <div style={{ background: "var(--bg-card)", padding: 32, borderRadius: "var(--radius-lg)", maxWidth: 400, width: "100%", textAlign: "center", margin: "20px" }}>
            <h3 style={{ marginBottom: 16 }}>Thanh toán qua {paymentMethod === 'momo' ? 'Ví MoMo' : 'Chuyển khoản'}</h3>
            
            <div style={{ background: "#fff", padding: 16, borderRadius: 8, display: "inline-block", marginBottom: 16 }}>
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" 
                alt="QR Code" 
                style={{ width: 200, height: 200 }} 
              />
            </div>
            
            <p style={{ marginBottom: 8 }}>Tổng tiền: <strong style={{ color: "var(--warning)" }}>{(book.price * buyQuantity + 30000).toLocaleString("vi-VN")}đ</strong></p>
            <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 24 }}>Vui lòng quét mã QR ở trên để thanh toán. Đơn hàng sẽ được Admin xử lý sau khi xác nhận tiền đã vào tài khoản.</p>
            
            <div style={{ display: "flex", gap: 16 }}>
              <button 
                className="btn" 
                style={{ flex: 1, background: "var(--bg-hover)" }} 
                onClick={() => setShowGuestQRModal(false)}
              >
                Hủy bỏ
              </button>
              <button 
                className="btn btn-primary" 
                style={{ flex: 1 }} 
                onClick={() => processGuestCheckout()}
              >
                Tôi đã thanh toán
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
